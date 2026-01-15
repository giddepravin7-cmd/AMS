// controllers/profileController.js
const { EmployeeProfile, User } = require('../models');

class ProfileController {

  // Get employee profile
  static async getProfile(req, res) {
    try {
      const { employeeId } = req.params;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      // Find profile with user association
      let profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId },
        include: [{
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        }]
      });

      // If profile doesn't exist, create a blank one
      if (!profile) {
        profile = await EmployeeProfile.create({
          employeeId: employeeId
        });
        
        // Fetch user details separately
        const user = await User.findByPk(employeeId, {
          attributes: ['id', 'name', 'email', 'role']
        });

        return res.status(200).json({
          success: true,
          data: {
            user: user,
            profile: profile
          }
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          user: profile.user,
          profile: profile
        }
      });

    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while fetching profile',
        error: error.message
      });
    }
  }

  // Update employee profile
  static async updateProfile(req, res) {
    try {
      const { employeeId } = req.params;
      const updates = req.body;

      if (!employeeId) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID is required'
        });
      }

      // Find or create profile
      let profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        profile = await EmployeeProfile.create({
          employeeId: employeeId,
          ...updates
        });
      } else {
        await profile.update(updates);
      }

      // Calculate profile completion
      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({
        profileCompletion: completionPercentage,
        isProfileComplete: completionPercentage === 100
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error while updating profile',
        error: error.message
      });
    }
  }

  // Update personal information
  static async updatePersonalInfo(req, res) {
    try {
      const { employeeId } = req.params;
      const { dateOfBirth, gender, maritalStatus, bloodGroup } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        dateOfBirth,
        gender,
        maritalStatus,
        bloodGroup
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Personal information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update personal info error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update contact information
  static async updateContactInfo(req, res) {
    try {
      const { employeeId } = req.params;
      const {
        phoneNumber,
        alternatePhoneNumber,
        emergencyContactName,
        emergencyContactNumber,
        emergencyContactRelation
      } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        phoneNumber,
        alternatePhoneNumber,
        emergencyContactName,
        emergencyContactNumber,
        emergencyContactRelation
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Contact information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update contact info error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update address information
  static async updateAddress(req, res) {
    try {
      const { employeeId } = req.params;
      const {
        currentAddress,
        currentCity,
        currentState,
        currentPincode,
        permanentAddress,
        permanentCity,
        permanentState,
        permanentPincode
      } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        currentAddress,
        currentCity,
        currentState,
        currentPincode,
        permanentAddress,
        permanentCity,
        permanentState,
        permanentPincode
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Address information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update address error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update professional information
  static async updateProfessionalInfo(req, res) {
    try {
      const { employeeId } = req.params;
      const {
        employeeCode,
        designation,
        department,
        dateOfJoining,
        reportingManagerName
      } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        employeeCode,
        designation,
        department,
        dateOfJoining,
        reportingManagerName
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Professional information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update professional info error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update bank details
  static async updateBankDetails(req, res) {
    try {
      const { employeeId } = req.params;
      const { bankName, bankAccountNumber, ifscCode, panNumber } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        bankName,
        bankAccountNumber,
        ifscCode,
        panNumber
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Bank details updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update bank details error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update education
  static async updateEducation(req, res) {
    try {
      const { employeeId } = req.params;
      const { highestQualification, university, yearOfPassing } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        highestQualification,
        university,
        yearOfPassing
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Education information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update education error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Update additional info (skills, languages, hobbies)
  static async updateAdditionalInfo(req, res) {
    try {
      const { employeeId } = req.params;
      const { skills, languages, hobbies } = req.body;

      const profile = await EmployeeProfile.findOne({
        where: { employeeId: employeeId }
      });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      await profile.update({
        skills,
        languages,
        hobbies
      });

      const completionPercentage = ProfileController.calculateProfileCompletion(profile);
      await profile.update({ profileCompletion: completionPercentage });

      return res.status(200).json({
        success: true,
        message: 'Additional information updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Update additional info error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  // Helper: Calculate profile completion percentage
  static calculateProfileCompletion(profile) {
    const fields = [
      // Personal Info (20%)
      'dateOfBirth', 'gender', 'maritalStatus', 'bloodGroup',
      
      // Contact Info (15%)
      'phoneNumber', 'emergencyContactName', 'emergencyContactNumber',
      
      // Address Info (15%)
      'currentAddress', 'currentCity', 'currentState',
      
      // Professional Info (20%)
      'employeeCode', 'designation', 'department', 'dateOfJoining',
      
      // Bank Details (15%)
      'bankName', 'bankAccountNumber', 'ifscCode', 'panNumber',
      
      // Education (10%)
      'highestQualification', 'university',
      
      // Additional (5%)
      'skills', 'languages'
    ];

    const filledFields = fields.filter(field => {
      const value = profile[field];
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return value !== null && value !== undefined && value !== '';
    });

    const percentage = Math.round((filledFields.length / fields.length) * 100);
    return percentage;
  }

  // Get all employee profiles (Admin only)
  static async getAllProfiles(req, res) {
    try {
      const profiles = await EmployeeProfile.findAll({
        include: [{
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'role']
        }],
        order: [['createdAt', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: profiles,
        count: profiles.length
      });

    } catch (error) {
      console.error('Get all profiles error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

module.exports = ProfileController;