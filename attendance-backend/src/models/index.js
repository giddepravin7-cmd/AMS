// models/index.js
const sequelize = require('../config/database');
const User = require('./user.model');
const Attendance = require('./Attendance');
const Leave = require('./Leave');
const LeaveBalance = require('./LeaveBalance');
const Regularization = require('./Regularization');
const Shift = require('./Shift');
const ShiftAssignment = require('./ShiftAssignment');
const ShiftChangeRequest = require('./ShiftChangeRequest');
const EmployeeProfile = require('./EmployeeProfile');

// ==================== USER ASSOCIATIONS ====================

// User <-> EmployeeProfile (One-to-One)
User.hasOne(EmployeeProfile, {
  foreignKey: 'employeeId',
  as: 'profile'
});
EmployeeProfile.belongsTo(User, {
  foreignKey: 'employeeId',
  as: 'user'
});

// User <-> Attendance (One-to-Many)
User.hasMany(Attendance, {
  foreignKey: 'userId',
  as: 'attendances'
});
Attendance.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User <-> Leave (One-to-Many)
User.hasMany(Leave, {
  foreignKey: 'userId',
  as: 'leaves'
});
Leave.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User <-> LeaveBalance (One-to-One)
User.hasOne(LeaveBalance, {
  foreignKey: 'userId',
  as: 'leaveBalance'
});
LeaveBalance.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User <-> Regularization (One-to-Many)
User.hasMany(Regularization, {
  foreignKey: 'userId',
  as: 'regularizations'
});
Regularization.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User <-> ShiftAssignment (One-to-Many)
User.hasMany(ShiftAssignment, {
  foreignKey: 'employeeId',
  as: 'shiftAssignments'
});
ShiftAssignment.belongsTo(User, {
  foreignKey: 'employeeId',
  as: 'employee'
});

// User <-> ShiftChangeRequest (One-to-Many)
User.hasMany(ShiftChangeRequest, {
  foreignKey: 'employeeId',
  as: 'shiftChangeRequests'
});
ShiftChangeRequest.belongsTo(User, {
  foreignKey: 'employeeId',
  as: 'employee'
});

// ==================== SHIFT ASSOCIATIONS ====================

// Shift <-> ShiftAssignment (One-to-Many)
Shift.hasMany(ShiftAssignment, {
  foreignKey: 'shiftId',
  as: 'assignments'
});
ShiftAssignment.belongsTo(Shift, {
  foreignKey: 'shiftId',
  as: 'shift'
});

// Shift <-> ShiftChangeRequest (One-to-Many for both current and requested shifts)
Shift.hasMany(ShiftChangeRequest, {
  foreignKey: 'currentShiftId',
  as: 'currentShiftRequests'
});
ShiftChangeRequest.belongsTo(Shift, {
  foreignKey: 'currentShiftId',
  as: 'currentShift'
});

Shift.hasMany(ShiftChangeRequest, {
  foreignKey: 'requestedShiftId',
  as: 'requestedShiftRequests'
});
ShiftChangeRequest.belongsTo(Shift, {
  foreignKey: 'requestedShiftId',
  as: 'requestedShift'
});

// ==================== EXPORTS ====================

module.exports = {
  sequelize,
  User,
  Attendance,
  Leave,
  LeaveBalance,
  Regularization,
  Shift,
  ShiftAssignment,
  ShiftChangeRequest,
  EmployeeProfile
};