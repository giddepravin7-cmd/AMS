const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shift = sequelize.define('Shift', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  shiftName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  shiftType: {
    type: DataTypes.ENUM('morning', 'evening', 'night', 'general', 'flexible'),
    allowNull: false,
    defaultValue: 'general'
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  gracePeriodMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 15,
    comment: 'Grace period for late coming in minutes'
  },
  breakDurationMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 60,
    comment: 'Total break duration in minutes'
  },
  workingHours: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    comment: 'Required working hours for this shift'
  },
  weeklyOffs: {
    type: DataTypes.JSON,
    defaultValue: [0, 6], // Sunday and Saturday
    comment: 'Array of day numbers (0=Sunday, 6=Saturday)'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'shifts',
  timestamps: true
});

module.exports = Shift;