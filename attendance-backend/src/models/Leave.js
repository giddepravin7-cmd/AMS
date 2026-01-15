const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Leave = sequelize.define('Leave', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  employeeId: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'employee_id'
  },
  employeeName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'employee_name'
  },
  leaveType: {
    type: DataTypes.ENUM('casual', 'sick', 'annual'),
    allowNull: false,
    field: 'leave_type'
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'start_date'
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'end_date'
  },
  totalDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'total_days'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'pending'
  },
  appliedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'applied_date'
  },
  approvedBy: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'approved_by'
  },
  approvedDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'approved_date'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'leaves',
  timestamps: true,
  underscored: true
});

module.exports = Leave;