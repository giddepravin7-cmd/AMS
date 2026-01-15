const Regularization = require('../models/Regularization');
const Attendance = require('../models/Attendance');
const { Op } = require('sequelize');

class RegularizationController {

  // Apply for regularization (Employee)
  static async applyRegularization(req, res) {
    try {
      const {
        employeeId,
        employeeName,
        date,
        requestType,
        requestedCheckInTime,
        requestedCheckOutTime,
        reason
      } = req.body;

      // Validation
      if (!employeeId || !employeeName || !date || !requestType || !reason) {
        return res.status(400).json({
          success: false,
          message: 'All required fields must be provided'
        });
      }

      // Check if regularization already exists for this date
      const existingRequest = await Regularization.findOne({
        where: {
          employeeId: employeeId,
          date: date,
          status: 'pending'
        }
      });

      if (existingRequest) {
        return res.status(400).json({
          success: false,
          message: 'A pending regularization request already exists for this date'
        });
      }

      // Create regularization request
      const regularization = await Regularization.create({
        employeeId,
        employeeName,
        date,
        requestType,
        requestedCheckInTime,
        requestedCheckOutTime,
        reason,
        status: 'pending'
      });

      return res.status(201).json({
        success: true,
        message: 'Regularization request submitted successfully',
        data: regularization
      });

    } catch (error) {
      console.error('Apply regularization error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while applying regularization',
        error: error.message
      });
    }
  }

  // Get employee's regularization requests
  static async getEmployeeRegularizations(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const regularizations = await Regularization.findAll({
        where: { employeeId: employeeId },
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: regularizations,
        count: regularizations.length
      });

    } catch (error) {
      console.error('Get employee regularizations error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get all regularization requests (HR)
  static async getAllRegularizations(req, res) {
    try {
      const regularizations = await Regularization.findAll({
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: regularizations,
        count: regularizations.length
      });

    } catch (error) {
      console.error('Get all regularizations error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Approve or Reject regularization (HR)
  static async updateRegularizationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, approvedBy, hrRemarks } = req.body;

      if (!id || !status || !approvedBy) {
        return res.status(400).json({
          success: false,
          message: 'Regularization ID, status, and approver name are required'
        });
      }

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be approved or rejected'
        });
      }

      const regularization = await Regularization.findByPk(id);

      if (!regularization) {
        return res.status(404).json({
          success: false,
          message: 'Regularization request not found'
        });
      }

      if (regularization.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'This regularization request has already been processed'
        });
      }

      // Update regularization status
      await regularization.update({
        status: status,
        approvedBy: approvedBy,
        approvedDate: new Date(),
        hrRemarks: hrRemarks || null
      });

      // If approved, update or create attendance record
      if (status === 'approved') {
        await RegularizationController.updateAttendanceFromRegularization(regularization);
      }

      return res.status(200).json({
        success: true,
        message: `Regularization request ${status} successfully`,
        data: regularization
      });

    } catch (error) {
      console.error('Update regularization status error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while updating regularization',
        error: error.message
      });
    }
  }

  // Cancel regularization request (Employee)
  static async cancelRegularization(req, res) {
    try {
      const { id } = req.params;
      const { employeeId } = req.body;

      if (!id || !employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Regularization ID and Employee ID are required'
        });
      }

      const regularization = await Regularization.findByPk(id);

      if (!regularization) {
        return res.status(404).json({
          success: false,
          message: 'Regularization request not found'
        });
      }

      if (regularization.employeeId !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized to cancel this request'
        });
      }

      if (regularization.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Cannot cancel a processed request'
        });
      }

      await regularization.destroy();

      return res.status(200).json({
        success: true,
        message: 'Regularization request cancelled successfully'
      });

    } catch (error) {
      console.error('Cancel regularization error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Helper: Update attendance from approved regularization
  static async updateAttendanceFromRegularization(regularization) {
    try {
      const { employeeId, employeeName, date, requestedCheckInTime, requestedCheckOutTime } = regularization;

      // Find existing attendance record
      let attendance = await Attendance.findOne({
        where: {
          employeeId: employeeId,
          date: date
        }
      });

      if (attendance) {
        // Update existing record
        const updateData = {};
        
        if (requestedCheckInTime) {
          updateData.checkInTime = requestedCheckInTime;
        }
        
        if (requestedCheckOutTime) {
          updateData.checkOutTime = requestedCheckOutTime;
        }

        // Calculate working hours if both times exist
        if (updateData.checkInTime || updateData.checkOutTime) {
          const checkIn = updateData.checkInTime || attendance.checkInTime;
          const checkOut = updateData.checkOutTime || attendance.checkOutTime;
          
          if (checkIn && checkOut) {
            const workingHours = RegularizationController.calculateWorkingHours(checkIn, checkOut);
            updateData.workingHours = workingHours;
            updateData.status = workingHours >= 9 ? 'present' : 'present'; // Mark as present
          }
        }

        await attendance.update(updateData);
      } else {
        // Create new attendance record
        const workingHours = requestedCheckInTime && requestedCheckOutTime
          ? RegularizationController.calculateWorkingHours(requestedCheckInTime, requestedCheckOutTime)
          : 0;

        await Attendance.create({
          employeeId,
          employeeName,
          date,
          checkInTime: requestedCheckInTime,
          checkOutTime: requestedCheckOutTime,
          status: 'present',
          workingHours: workingHours
        });
      }

      return true;
    } catch (error) {
      console.error('Update attendance error:', error);
      throw error;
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
}

module.exports = RegularizationController;