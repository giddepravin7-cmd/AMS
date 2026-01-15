const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShiftAssignment = sequelize.define('ShiftAssignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  employeeId: {
    type: DataTypes.INTEGER, // Changed from STRING to INTEGER
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  employeeName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  shiftId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'shifts',
      key: 'id'
    }
  },
  assignmentType: {
    type: DataTypes.ENUM('permanent', 'temporary', 'rotating'),
    allowNull: false,
    defaultValue: 'permanent'
  },
  effectiveFrom: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  effectiveTo: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'Null means permanent assignment'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  assignedBy: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'HR name who assigned the shift'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'shift_assignments',
  timestamps: true
});

module.exports = ShiftAssignment;