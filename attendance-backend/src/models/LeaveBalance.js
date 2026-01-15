const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LeaveBalance = sequelize.define('LeaveBalance', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  employeeId: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'employee_id'
  },
  casualLeave: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 12,
    field: 'casual_leave'
  },
  sickLeave: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 12,
    field: 'sick_leave'
  },
  annualLeave: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 18,
    field: 'annual_leave'
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: new Date().getFullYear()
  }
}, {
  tableName: 'leave_balances',
  timestamps: true,
  underscored: true
});

module.exports = LeaveBalance;