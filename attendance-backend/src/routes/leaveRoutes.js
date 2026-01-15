const express = require('express');
const router = express.Router();
const LeaveController = require('../controllers/leaveController');

// Employee routes
router.post('/apply', LeaveController.applyLeave);
router.get('/employee/:employeeId', LeaveController.getEmployeeLeaves);
router.get('/balance/:employeeId', LeaveController.getLeaveBalance);
router.delete('/cancel/:id', LeaveController.cancelLeave);

// Admin routes
router.get('/all', LeaveController.getAllLeaves);
router.put('/status/:id', LeaveController.updateLeaveStatus);

module.exports = router;