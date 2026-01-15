const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Regularization = sequelize.define('Regularization', {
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
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  requestType: {
    type: DataTypes.ENUM('missing-checkin', 'missing-checkout', 'forgot-checkin', 'forgot-checkout', 'incorrect-time', 'other'),
    allowNull: false,
    field: 'request_type'
  },
  requestedCheckInTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'requested_check_in_time'
  },
  requestedCheckOutTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'requested_check_out_time'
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
  hrRemarks: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'hr_remarks'
  },
  appliedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'applied_date'
  }
}, {
  tableName: 'regularization',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['employee_id', 'date']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = Regularization;