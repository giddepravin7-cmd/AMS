// models/EmployeeProfile.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeProfile = sequelize.define('EmployeeProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  
  // Personal Information
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other'),
    allowNull: true
  },
  maritalStatus: {
    type: DataTypes.ENUM('single', 'married', 'divorced', 'widowed'),
    allowNull: true
  },
  bloodGroup: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  
  // Contact Information
  phoneNumber: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  alternatePhoneNumber: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  emergencyContactName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  emergencyContactNumber: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  emergencyContactRelation: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  
  // Address Information
  currentAddress: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  currentCity: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  currentState: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  currentPincode: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  
  permanentAddress: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  permanentCity: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  permanentState: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  permanentPincode: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  
  // Professional Information
  employeeCode: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  designation: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  dateOfJoining: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  reportingManagerName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  
  // Bank Details
  bankName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  bankAccountNumber: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  ifscCode: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  panNumber: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  
  // Identification
  aadharNumber: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  passportNumber: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  
  // Education
  highestQualification: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  university: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  yearOfPassing: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  
  // Additional Information
  skills: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('skills');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('skills', JSON.stringify(value));
    }
  },
  
  languages: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('languages');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('languages', JSON.stringify(value));
    }
  },
  
  hobbies: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  
  // Profile Status
  profileCompletion: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  
  isProfileComplete: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'employee_profiles',
  timestamps: true
});

module.exports = EmployeeProfile;