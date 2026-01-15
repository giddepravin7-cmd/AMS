// routes/profileRoutes.js
const express = require('express');
const router = express.Router();
const ProfileController = require('../controllers/profileController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

// Debug logging
console.log('ProfileController:', ProfileController);
console.log('authenticate:', authenticate);
console.log('authorize:', authorize);
console.log('getProfile:', ProfileController.getProfile);

// Check if functions exist
if (typeof authenticate !== 'function') {
  console.error('ERROR: authenticate is not a function!');
}
if (typeof authorize !== 'function') {
  console.error('ERROR: authorize is not a function!');
}
if (typeof ProfileController.getProfile !== 'function') {
  console.error('ERROR: ProfileController.getProfile is not a function!');
}

// Get employee profile
router.get('/:employeeId', authenticate, ProfileController.getProfile);

// Update full profile
router.put('/:employeeId', authenticate, ProfileController.updateProfile);

// Update specific sections
router.put('/:employeeId/personal', authenticate, ProfileController.updatePersonalInfo);
router.put('/:employeeId/contact', authenticate, ProfileController.updateContactInfo);
router.put('/:employeeId/address', authenticate, ProfileController.updateAddress);
router.put('/:employeeId/professional', authenticate, ProfileController.updateProfessionalInfo);
router.put('/:employeeId/bank', authenticate, ProfileController.updateBankDetails);
router.put('/:employeeId/education', authenticate, ProfileController.updateEducation);
router.put('/:employeeId/additional', authenticate, ProfileController.updateAdditionalInfo);

// Admin routes
router.get('/', authenticate, authorize(['admin', 'hr']), ProfileController.getAllProfiles);

module.exports = router;