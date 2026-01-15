const { Shift, ShiftAssignment, ShiftChangeRequest } = require('../models');
const { Op } = require('sequelize');
class ShiftController {

  // ==================== SHIFT CRUD (HR ONLY) ====================

  // Create new shift
  static async createShift(req, res) {
    try {
      const {
        shiftName,
        shiftType,
        startTime,
        endTime,
        gracePeriodMinutes,
        breakDurationMinutes,
        workingHours,
        weeklyOffs,
        description,
        createdBy
      } = req.body;

      // Validation
      if (!shiftName || !shiftType || !startTime || !endTime || !workingHours) {
        return res.status(400).json({
          success: false,
          message: 'Required fields: shiftName, shiftType, startTime, endTime, workingHours'
        });
      }

      // Check if shift name already exists
      const existingShift = await Shift.findOne({
        where: { shiftName: shiftName }
      });

      if (existingShift) {
        return res.status(400).json({
          success: false,
          message: 'Shift with this name already exists'
        });
      }

      // Create shift
      const shift = await Shift.create({
        shiftName,
        shiftType,
        startTime,
        endTime,
        gracePeriodMinutes: gracePeriodMinutes || 15,
        breakDurationMinutes: breakDurationMinutes || 60,
        workingHours,
        weeklyOffs: weeklyOffs || [0, 6],
        description,
        createdBy,
        isActive: true
      });

      return res.status(201).json({
        success: true,
        message: 'Shift created successfully',
        data: shift
      });

    } catch (error) {
      console.error('Create shift error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while creating shift',
        error: error.message
      });
    }
  }

  // Get all shifts
  static async getAllShifts(req, res) {
    try {
      const shifts = await Shift.findAll({
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: shifts,
        count: shifts.length
      });

    } catch (error) {
      console.error('Get shifts error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get active shifts only
  static async getActiveShifts(req, res) {
    try {
      const shifts = await Shift.findAll({
        where: { isActive: true },
        order: [['shiftName', 'ASC']]
      });

      return res.status(200).json({
        success: true,
        data: shifts,
        count: shifts.length
      });

    } catch (error) {
      console.error('Get active shifts error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get shift by ID
  static async getShiftById(req, res) {
    try {
      const { id } = req.params;

      const shift = await Shift.findByPk(id);

      if (!shift) {
        return res.status(404).json({
          success: false,
          message: 'Shift not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: shift
      });

    } catch (error) {
      console.error('Get shift error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update shift
  static async updateShift(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const shift = await Shift.findByPk(id);

      if (!shift) {
        return res.status(404).json({
          success: false,
          message: 'Shift not found'
        });
      }

      await shift.update(updates);

      return res.status(200).json({
        success: true,
        message: 'Shift updated successfully',
        data: shift
      });

    } catch (error) {
      console.error('Update shift error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Delete shift (soft delete by setting isActive to false)
  static async deleteShift(req, res) {
    try {
      const { id } = req.params;

      const shift = await Shift.findByPk(id);

      if (!shift) {
        return res.status(404).json({
          success: false,
          message: 'Shift not found'
        });
      }

      // Check if any employees are assigned to this shift
      const assignmentsCount = await ShiftAssignment.count({
        where: {
          shiftId: id,
          isActive: true
        }
      });

      if (assignmentsCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete shift. ${assignmentsCount} employee(s) are currently assigned to this shift.`
        });
      }

      // Soft delete
      await shift.update({ isActive: false });

      return res.status(200).json({
        success: true,
        message: 'Shift deleted successfully'
      });

    } catch (error) {
      console.error('Delete shift error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // ==================== SHIFT ASSIGNMENTS (HR ONLY) ====================

  // Assign shift to employee
static async assignShift(req, res) {
  try {
    const {
      employeeId,
      employeeName,
      shiftId,
      assignmentType,
      effectiveFrom,
      effectiveTo,
      assignedBy,
      remarks
    } = req.body;

    // ADD THESE LOGS
    console.log('=== ASSIGN SHIFT REQUEST ===');
    console.log('Employee ID:', employeeId);
    console.log('Employee Name:', employeeName);
    console.log('Shift ID:', shiftId);
    console.log('Effective From:', effectiveFrom);

    // Validation
    if (!employeeId || !employeeName || !shiftId || !effectiveFrom || !assignedBy) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: employeeId, employeeName, shiftId, effectiveFrom, assignedBy'
      });
    }

    // Check if shift exists
    const shift = await Shift.findByPk(shiftId);
    if (!shift) {
      return res.status(404).json({
        success: false,
        message: 'Shift not found'
      });
    }

    console.log('✅ Shift found:', shift.shiftName); // ADD THIS

    // ... rest of your overlapping check code ...

    // Create assignment
    const assignment = await ShiftAssignment.create({
      employeeId,
      employeeName,
      shiftId,
      assignmentType: assignmentType || 'permanent',
      effectiveFrom,
      effectiveTo,
      assignedBy,
      remarks,
      isActive: true
    });

    console.log('✅ Assignment created with ID:', assignment.id); // ADD THIS

    // Fetch with shift details
    const assignmentWithShift = await ShiftAssignment.findByPk(assignment.id, {
      include: [{
        model: Shift,
        as: 'shift'
      }]
    });

    console.log('✅ Assignment with shift loaded:', assignmentWithShift ? 'YES' : 'NO'); // ADD THIS

    return res.status(201).json({
      success: true,
      message: 'Shift assigned successfully',
      data: assignmentWithShift || assignment
    });

  } catch (error) {
    console.error('❌ Assign shift error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

  // Get all shift assignments
  static async getAllAssignments(req, res) {
    try {
      const assignments = await ShiftAssignment.findAll({
        include: [{
          model: Shift,
          as: 'shift'
        }],
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: assignments,
        count: assignments.length
      });

    } catch (error) {
      console.error('Get assignments error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get employee's current shift
  static async getEmployeeCurrentShift(req, res) {
  try {
    const { employeeId } = req.params;
    const today = new Date().toISOString().split('T')[0];

    // ADD THESE LOGS
    console.log('=== GET CURRENT SHIFT ===');
    console.log('Employee ID:', employeeId);
    console.log('Today:', today);

    const assignment = await ShiftAssignment.findOne({
      where: {
        employeeId: employeeId,
        isActive: true,
        effectiveFrom: { [Op.lte]: today },
        [Op.or]: [
          { effectiveTo: null },
          { effectiveTo: { [Op.gte]: today } }
        ]
      },
      include: [{
        model: Shift,
        as: 'shift'
      }],
      order: [['effectiveFrom', 'DESC']]
    });

    console.log('Assignment found:', assignment ? 'YES' : 'NO'); // ADD THIS
    if (assignment) {
      console.log('Assignment details:', JSON.stringify(assignment.toJSON(), null, 2)); // ADD THIS
    }

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'No active shift assignment found for this employee'
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment
    });

  } catch (error) {
    console.error('❌ Get employee shift error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

  // Get employee's shift history
  static async getEmployeeShiftHistory(req, res) {
    try {
      const { employeeId } = req.params;

      const assignments = await ShiftAssignment.findAll({
        where: { employeeId: employeeId },
        include: [{
          model: Shift,
          as: 'shift'
        }],
        order: [['effectiveFrom', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: assignments,
        count: assignments.length
      });

    } catch (error) {
      console.error('Get shift history error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update shift assignment
  static async updateAssignment(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const assignment = await ShiftAssignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      await assignment.update(updates);

      return res.status(200).json({
        success: true,
        message: 'Assignment updated successfully',
        data: assignment
      });

    } catch (error) {
      console.error('Update assignment error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Delete assignment
  static async deleteAssignment(req, res) {
    try {
      const { id } = req.params;

      const assignment = await ShiftAssignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      await assignment.update({ isActive: false });

      return res.status(200).json({
        success: true,
        message: 'Assignment deleted successfully'
      });

    } catch (error) {
      console.error('Delete assignment error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // ==================== SHIFT CHANGE REQUESTS ====================

  // Apply for shift change (Employee)
  static async applyShiftChange(req, res) {
    try {
      const {
        employeeId,
        employeeName,
        currentShiftId,
        requestedShiftId,
        requestType,
        effectiveFrom,
        effectiveTo,
        reason
      } = req.body;

      // Validation
      if (!employeeId || !employeeName || !currentShiftId || !requestedShiftId || !effectiveFrom || !reason) {
        return res.status(400).json({
          success: false,
          message: 'All required fields must be filled'
        });
      }

      // Validate temporary requests have end date
      if (requestType === 'temporary' && !effectiveTo) {
        return res.status(400).json({
          success: false,
          message: 'End date is required for temporary shift change requests'
        });
      }

      // Create request
      const request = await ShiftChangeRequest.create({
        employeeId,
        employeeName,
        currentShiftId,
        requestedShiftId,
        requestType: requestType || 'temporary',
        effectiveFrom,
        effectiveTo,
        reason,
        status: 'pending',
        appliedDate: new Date()
      });

      return res.status(201).json({
        success: true,
        message: 'Shift change request submitted successfully',
        data: request
      });

    } catch (error) {
      console.error('Apply shift change error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get employee's shift change requests
  static async getEmployeeShiftChangeRequests(req, res) {
    try {
      const { employeeId } = req.params;

      const requests = await ShiftChangeRequest.findAll({
        where: { employeeId: employeeId },
        include: [
          {
            model: Shift,
            as: 'currentShift'
          },
          {
            model: Shift,
            as: 'requestedShift'
          }
        ],
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: requests,
        count: requests.length
      });

    } catch (error) {
      console.error('Get shift change requests error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Get all shift change requests (HR)
  static async getAllShiftChangeRequests(req, res) {
    try {
      const requests = await ShiftChangeRequest.findAll({
        include: [
          {
            model: Shift,
            as: 'currentShift'
          },
          {
            model: Shift,
            as: 'requestedShift'
          }
        ],
        order: [['appliedDate', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: requests,
        count: requests.length
      });

    } catch (error) {
      console.error('Get all shift change requests error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update shift change request status (HR)
  static async updateShiftChangeRequestStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, approvedBy, hrRemarks } = req.body;

      if (!status || !approvedBy) {
        return res.status(400).json({
          success: false,
          message: 'Status and approvedBy are required'
        });
      }

      const request = await ShiftChangeRequest.findByPk(id);

      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Request not found'
        });
      }

      if (request.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Request has already been processed'
        });
      }

      await request.update({
        status,
        approvedBy,
        approvedDate: new Date(),
        hrRemarks
      });

      // If approved, create new shift assignment
      if (status === 'approved') {
        await ShiftAssignment.create({
          employeeId: request.employeeId,
          employeeName: request.employeeName,
          shiftId: request.requestedShiftId,
          assignmentType: request.requestType,
          effectiveFrom: request.effectiveFrom,
          effectiveTo: request.effectiveTo,
          assignedBy: approvedBy,
          remarks: `Shift change request approved. ${hrRemarks || ''}`,
          isActive: true
        });
      }

      return res.status(200).json({
        success: true,
        message: `Shift change request ${status} successfully`,
        data: request
      });

    } catch (error) {
      console.error('Update shift change request error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Cancel shift change request (Employee)
  static async cancelShiftChangeRequest(req, res) {
    try {
      const { id } = req.params;
      const { employeeId } = req.body;

      const request = await ShiftChangeRequest.findByPk(id);

      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Request not found'
        });
      }

      if (request.employeeId !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized to cancel this request'
        });
      }

      if (request.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Only pending requests can be cancelled'
        });
      }

      await request.destroy();

      return res.status(200).json({
        success: true,
        message: 'Shift change request cancelled successfully'
      });

    } catch (error) {
      console.error('Cancel shift change request error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

module.exports = ShiftController;