// ==================== BACKEND: attendanceController.js ====================
const Attendance = require('../models/Attendance');
const { Op } = require('sequelize');

class AttendanceController {

  // Check-in with time validation
  static async checkIn(req, res) {
    try {
      const { employeeId, employeeName } = req.body;

      if (!employeeId || !employeeName) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID and name are required'
        });
      }

      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().split(' ')[0];
      
      const [currentHour, currentMin] = currentTime.split(':').map(Number);
      const currentTimeInMinutes = currentHour * 60 + currentMin;

      // Define working hours constraints
      const workStartTime = 9 * 60; // 9:00 AM
      const lateCheckInLimit = 9 * 60 + 30; // 9:30 AM grace period
      const workEndTime = 17 * 60; // 5:00 PM

      // Check if check-in time is after work end time
      if (currentTimeInMinutes >= workEndTime) {
        return res.status(400).json({
          success: false,
          message: 'Check-in time has passed. Working hours are 9:00 AM to 5:00 PM'
        });
      }

      // Check if already checked in
      const existingRecord = await Attendance.findOne({
        where: {
          employeeId: employeeId,
          date: today
        }
      });

      if (existingRecord && existingRecord.checkInTime) {
        return res.status(400).json({
          success: false,
          message: 'Already checked in today',
          data: existingRecord
        });
      }

      // Determine check-in status
      let checkInStatus = 'on-time';
      if (currentTimeInMinutes > lateCheckInLimit) {
        checkInStatus = 'late';
      }

      // Create check-in record
      const attendance = await Attendance.create({
        employeeId,
        employeeName,
        date: today,
        checkInTime: currentTime,
        status: 'checked-in',
        checkInStatus: checkInStatus
      });

      const message = checkInStatus === 'late' 
        ? `Check-in successful (Late arrival at ${currentTime})` 
        : `Check-in successful at ${currentTime}`;

      return res.status(201).json({
        success: true,
        message: message,
        data: attendance,
        checkInStatus: checkInStatus
      });

    } catch (error) {
      console.error('Check-in error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during check-in',
        error: error.message
      });
    }
  }

  // Check-out with 9-hour minimum validation
  static async checkOut(req, res) {
    try {
      const { employeeId } = req.body;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().split(' ')[0];

      // Find today's check-in record
      const record = await Attendance.findOne({
        where: {
          employeeId: employeeId,
          date: today,
          checkOutTime: null
        }
      });

      if (!record) {
        return res.status(400).json({
          success: false,
          message: 'No check-in record found for today or already checked out'
        });
      }

      // Calculate working hours
      const workingHours = AttendanceController.calculateWorkingHours(
        record.checkInTime,
        currentTime
      );

      // Define minimum working hours
      const minimumWorkingHours = 9;
      const earlyCheckOutGracePeriod = 8.5;

      // Validate minimum working hours
      if (workingHours < earlyCheckOutGracePeriod) {
        const remainingHours = (minimumWorkingHours - workingHours).toFixed(2);
        const expectedCheckOutTime = AttendanceController.calculateExpectedCheckOutTime(
          record.checkInTime,
          minimumWorkingHours
        );
        
        return res.status(400).json({
          success: false,
          message: `Cannot check out yet. You need to work ${minimumWorkingHours} hours. Currently worked: ${workingHours.toFixed(2)} hours. Remaining: ${remainingHours} hours. Expected check-out time: ${expectedCheckOutTime}`,
          data: {
            checkInTime: record.checkInTime,
            currentTime: currentTime,
            hoursWorked: workingHours,
            hoursRequired: minimumWorkingHours,
            remainingHours: parseFloat(remainingHours),
            expectedCheckOutTime: expectedCheckOutTime
          }
        });
      }

      // Determine final status
      let finalStatus = 'present';
      let statusMessage = 'Check-out successful';

      if (workingHours < minimumWorkingHours) {
        finalStatus = 'partial';
        statusMessage = `Early check-out recorded. Worked ${workingHours.toFixed(2)} hours (${minimumWorkingHours} hours recommended)`;
      } else {
        statusMessage = `Check-out successful. Total working hours: ${workingHours.toFixed(2)} hours`;
      }

      // Update with check-out time
      await record.update({
        checkOutTime: currentTime,
        status: finalStatus,
        workingHours: workingHours
      });

      return res.status(200).json({
        success: true,
        message: statusMessage,
        data: record
      });

    } catch (error) {
      console.error('Check-out error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during check-out',
        error: error.message
      });
    }
  }

  // Get today's attendance
  static async getTodayAttendance(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const today = new Date().toISOString().split('T')[0];
      const record = await Attendance.findOne({
        where: {
          employeeId: employeeId,
          date: today
        }
      });

      // Calculate remaining time if checked in but not checked out
      let additionalInfo = null;
      if (record && record.checkInTime && !record.checkOutTime) {
        const currentTime = new Date().toTimeString().split(' ')[0];
        const currentWorkingHours = AttendanceController.calculateWorkingHours(
          record.checkInTime,
          currentTime
        );
        const minimumHours = 9;
        const remainingHours = Math.max(0, minimumHours - currentWorkingHours);
        const expectedCheckOutTime = AttendanceController.calculateExpectedCheckOutTime(
          record.checkInTime,
          minimumHours
        );

        additionalInfo = {
          currentWorkingHours: parseFloat(currentWorkingHours.toFixed(2)),
          remainingHours: parseFloat(remainingHours.toFixed(2)),
          expectedCheckOutTime: expectedCheckOutTime,
          canCheckOut: currentWorkingHours >= 8.5
        };
      }

      return res.status(200).json({
        success: true,
        data: record,
        additionalInfo: additionalInfo
      });

    } catch (error) {
      console.error('Get today attendance error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get employee statistics
  static async getEmployeeStats(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const records = await Attendance.findAll({
        where: {
          employeeId: employeeId
        }
      });

      const daysPresent = records.filter(r => r.status === 'present').length;
      const daysPartial = records.filter(r => r.status === 'partial').length;
      const totalHours = records
        .filter(r => r.workingHours)
        .reduce((sum, r) => sum + parseFloat(r.workingHours), 0);

      return res.status(200).json({
        success: true,
        data: {
          totalDays: records.length,
          daysPresent: daysPresent,
          daysPartial: daysPartial,
          totalHours: parseFloat(totalHours.toFixed(2)),
          averageHours: records.length > 0 ? parseFloat((totalHours / records.length).toFixed(2)) : 0
        }
      });

    } catch (error) {
      console.error('Get stats error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get all attendance records (Admin)
  static async getAllAttendance(req, res) {
    try {
      const records = await Attendance.findAll({
        order: [['date', 'DESC'], ['checkInTime', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: records,
        count: records.length
      });

    } catch (error) {
      console.error('Get all attendance error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get attendance by date (Admin)
  static async getAttendanceByDate(req, res) {
    try {
      const { date } = req.params;

      if (!date) {
        return res.status(400).json({
          success: false,
          message: 'Date is required'
        });
      }

      const records = await Attendance.findAll({
        where: {
          date: date
        },
        order: [['checkInTime', 'ASC']]
      });

      return res.status(200).json({
        success: true,
        data: records,
        count: records.length
      });

    } catch (error) {
      console.error('Get attendance by date error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get employee attendance history
  static async getEmployeeAttendance(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const records = await Attendance.findAll({
        where: {
          employeeId: employeeId
        },
        order: [['date', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: records,
        count: records.length
      });

    } catch (error) {
      console.error('Get employee attendance error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Delete attendance record (Admin only)
  static async deleteAttendance(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Attendance ID is required'
        });
      }

      const result = await Attendance.destroy({
        where: { id: id }
      });

      if (result === 0) {
        return res.status(404).json({
          success: false,
          message: 'Attendance record not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Attendance record deleted successfully'
      });

    } catch (error) {
      console.error('Delete attendance error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Helper: Calculate working hours
  static calculateWorkingHours(checkIn, checkOut) {
    const [inHour, inMin] = checkIn.split(':').map(Number);
    const [outHour, outMin] = checkOut.split(':').map(Number);

    const inMinutes = inHour * 60 + inMin;
    const outMinutes = outHour * 60 + outMin;

    return parseFloat(((outMinutes - inMinutes) / 60).toFixed(2));
  }

  // Helper: Calculate expected check-out time
  static calculateExpectedCheckOutTime(checkInTime, requiredHours) {
    const [inHour, inMin] = checkInTime.split(':').map(Number);
    const inMinutes = inHour * 60 + inMin;
    const outMinutes = inMinutes + (requiredHours * 60);
    
    const outHour = Math.floor(outMinutes / 60);
    const outMin = Math.floor(outMinutes % 60);
    
    return `${String(outHour).padStart(2, '0')}:${String(outMin).padStart(2, '0')}:00`;
  }
}

module.exports = AttendanceController;