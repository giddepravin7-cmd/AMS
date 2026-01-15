const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Your existing Sequelize connection

const Attendance = sequelize.define('Attendance', {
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
  checkInTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'check_in_time'
  },
  checkOutTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'check_out_time'
  },
  status: {
    type: DataTypes.ENUM('present', 'absent', 'checked-in'),
    allowNull: false,
    defaultValue: 'checked-in'
  },
  workingHours: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    defaultValue: 0.00,
    field: 'working_hours'
  }
}, {
  tableName: 'attendance',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'date']
    }
  ]
});

module.exports = Attendance;