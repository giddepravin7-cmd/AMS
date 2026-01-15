const Leave = require('../models/Leave');
const LeaveBalance = require('../models/LeaveBalance');
const { Op } = require('sequelize');

class LeaveController {

  // Apply for leave
  static async applyLeave(req, res) {
    try {
      const { employeeId, employeeName, leaveType, startDate, endDate, reason } = req.body;

      // Validation
      if (!employeeId || !employeeName || !leaveType || !startDate || !endDate || !reason) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
      }

      // Calculate total days
      const start = new Date(startDate);
      const end = new Date(endDate);
      const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

      if (totalDays <= 0) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }

      // Check leave balance
      let leaveBalance = await LeaveBalance.findOne({
        where: { employeeId: employeeId }
      });

      // If no balance record exists, create one with default values
      if (!leaveBalance) {
        leaveBalance = await LeaveBalance.create({
          employeeId: employeeId,
          casualLeave: 12,
          sickLeave: 12,
          annualLeave: 18,
          year: new Date().getFullYear()
        });
      }

      // Check if sufficient balance
      const balanceField = leaveType === 'casual' ? 'casualLeave' : 
                          leaveType === 'sick' ? 'sickLeave' : 'annualLeave';
      
      if (leaveBalance[balanceField] < totalDays) {
        return res.status(400).json({
          success: false,
          message: `Insufficient ${leaveType} leave balance. Available: ${leaveBalance[balanceField]} days`
        });
      }

      // Check for overlapping leave requests
      const overlapping = await Leave.findOne({
        where: {
          employeeId: employeeId,
          status: { [Op.in]: ['pending', 'approved'] },
          [Op.or]: [
            {
              startDate: { [Op.between]: [startDate, endDate] }
            },
            {
              endDate: { [Op.between]: [startDate, endDate] }
            },
            {
              [Op.and]: [
                { startDate: { [Op.lte]: startDate } },
                { endDate: { [Op.gte]: endDate } }
              ]
            }
          ]
        }
      });

      if (overlapping) {
        return res.status(400).json({
          success: false,
          message: 'You already have a leave request for overlapping dates'
        });
      }

      // Create leave request
      const leave = await Leave.create({
        employeeId,
        employeeName,
        leaveType,
        startDate,
        endDate,
        totalDays,
        reason,
        status: 'pending'
      });

      return res.status(201).json({
        success: true,
        message: 'Leave request submitted successfully',
        data: leave
      });

    } catch (error) {
      console.error('Apply leave error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while applying for leave',
        error: error.message
      });
    }
  }

  // Get employee's leave requests
  static async getEmployeeLeaves(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      const leaves = await Leave.findAll({
        where: { employeeId: employeeId },
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: leaves,
        count: leaves.length
      });

    } catch (error) {
      console.error('Get employee leaves error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get leave balance
  static async getLeaveBalance(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      let leaveBalance = await LeaveBalance.findOne({
        where: { employeeId: employeeId }
      });

      // If no balance record exists, create one
      if (!leaveBalance) {
        leaveBalance = await LeaveBalance.create({
          employeeId: employeeId,
          casualLeave: 12,
          sickLeave: 12,
          annualLeave: 18,
          year: new Date().getFullYear()
        });
      }

      return res.status(200).json({
        success: true,
        data: leaveBalance
      });

    } catch (error) {
      console.error('Get leave balance error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Cancel leave request (only pending requests)
  static async cancelLeave(req, res) {
    try {
      const { id } = req.params;
      const { employeeId } = req.body;

      if (!id || !employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Leave ID and Employee ID are required'
        });
      }

      const leave = await Leave.findOne({
        where: { 
          id: id,
          employeeId: employeeId,
          status: 'pending'
        }
      });

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found or cannot be cancelled'
        });
      }

      await leave.destroy();

      return res.status(200).json({
        success: true,
        message: 'Leave request cancelled successfully'
      });

    } catch (error) {
      console.error('Cancel leave error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get all leave requests (Admin)
  static async getAllLeaves(req, res) {
    try {
      const leaves = await Leave.findAll({
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: leaves,
        count: leaves.length
      });

    } catch (error) {
      console.error('Get all leaves error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Approve/Reject leave (Admin)
  static async updateLeaveStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, approvedBy, remarks } = req.body;

      if (!id || !status || !approvedBy) {
        return res.status(400).json({
          success: false,
          message: 'Leave ID, status, and approver name are required'
        });
      }

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either approved or rejected'
        });
      }

      const leave = await Leave.findByPk(id);

      if (!leave) {
        return res.status(404).json({
          success: false,
          message: 'Leave request not found'
        });
      }

      if (leave.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Leave request has already been processed'
        });
      }

      // Update leave status
      await leave.update({
        status: status,
        approvedBy: approvedBy,
        approvedDate: new Date(),
        remarks: remarks || null
      });

      // If approved, deduct from leave balance
      if (status === 'approved') {
        const leaveBalance = await LeaveBalance.findOne({
          where: { employeeId: leave.employeeId }
        });

        if (leaveBalance) {
          const balanceField = leave.leaveType === 'casual' ? 'casualLeave' : 
                              leave.leaveType === 'sick' ? 'sickLeave' : 'annualLeave';
          
          await leaveBalance.update({
            [balanceField]: leaveBalance[balanceField] - leave.totalDays
          });
        }
      }

      return res.status(200).json({
        success: true,
        message: `Leave request ${status} successfully`,
        data: leave
      });

    } catch (error) {
      console.error('Update leave status error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

}

module.exports = LeaveController;