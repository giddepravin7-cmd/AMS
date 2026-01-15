const express = require('express');
const router = express.Router();
const AttendanceController = require('../controllers/attendanceController');

// Employee routes
router.post('/checkin', AttendanceController.checkIn);
router.post('/checkout', AttendanceController.checkOut);
router.get('/today/:employeeId', AttendanceController.getTodayAttendance);
router.get('/stats/:employeeId', AttendanceController.getEmployeeStats);
router.get('/employee/:employeeId', AttendanceController.getEmployeeAttendance);

// Admin routes
router.get('/all', AttendanceController.getAllAttendance);
router.get('/date/:date', AttendanceController.getAttendanceByDate);
router.delete('/:id', AttendanceController.deleteAttendance);

module.exports = router;