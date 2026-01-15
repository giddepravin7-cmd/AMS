const express = require('express');
const router = express.Router();
const RegularizationController = require('../controllers/regularizationController');

// Employee routes
router.post('/apply', RegularizationController.applyRegularization);
router.get('/employee/:employeeId', RegularizationController.getEmployeeRegularizations);
router.delete('/cancel/:id', RegularizationController.cancelRegularization);

// HR routes
router.get('/all', RegularizationController.getAllRegularizations);
router.put('/status/:id', RegularizationController.updateRegularizationStatus);

module.exports = router;