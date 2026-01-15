const express = require('express');
const router = express.Router();
const ShiftController = require('../controllers/shiftController');

// ==================== SHIFT MANAGEMENT ROUTES (HR) ====================

// Shift CRUD
router.post('/create', ShiftController.createShift);
router.get('/all', ShiftController.getAllShifts);
router.get('/active', ShiftController.getActiveShifts);
router.get('/:id', ShiftController.getShiftById);
router.put('/:id', ShiftController.updateShift);
router.delete('/:id', ShiftController.deleteShift);

// ==================== SHIFT ASSIGNMENT ROUTES (HR) ====================

router.post('/assign', ShiftController.assignShift);
router.get('/assignments/all', ShiftController.getAllAssignments);
router.get('/assignments/employee/:employeeId', ShiftController.getEmployeeCurrentShift);
router.get('/assignments/history/:employeeId', ShiftController.getEmployeeShiftHistory);
router.put('/assignments/:id', ShiftController.updateAssignment);
router.delete('/assignments/:id', ShiftController.deleteAssignment);

// ==================== SHIFT CHANGE REQUEST ROUTES ====================

// Employee routes
router.post('/change-request/apply', ShiftController.applyShiftChange);
router.get('/change-request/employee/:employeeId', ShiftController.getEmployeeShiftChangeRequests);
router.delete('/change-request/:id/cancel', ShiftController.cancelShiftChangeRequest);

// HR routes
router.get('/change-request/all', ShiftController.getAllShiftChangeRequests);
router.put('/change-request/:id/status', ShiftController.updateShiftChangeRequestStatus);

module.exports = router;