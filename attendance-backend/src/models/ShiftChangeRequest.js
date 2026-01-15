const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShiftChangeRequest = sequelize.define('ShiftChangeRequest', {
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
  currentShiftId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'shifts',
      key: 'id'
    }
  },
  requestedShiftId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'shifts',
      key: 'id'
    }
  },
  requestType: {
    type: DataTypes.ENUM('permanent', 'temporary'),
    allowNull: false,
    defaultValue: 'temporary'
  },
  effectiveFrom: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  effectiveTo: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'Required for temporary change requests'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  approvedBy: {
    type: DataTypes.STRING,
    allowNull: true
  },
  approvedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  hrRemarks: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  appliedDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'shift_change_requests',
  timestamps: true
});

module.exports = ShiftChangeRequest;