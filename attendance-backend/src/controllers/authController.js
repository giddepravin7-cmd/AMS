const { validationResult } = require('express-validator');
const db = require('../models');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');
const { STATUS_CODES } = require('../config/constants');

// Signup
exports.signup = async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', STATUS_CODES.BAD_REQUEST, errors.array());
    }

    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', STATUS_CODES.BAD_REQUEST);
    }

    // Create user
    const user = await db.User.create({
      name,
      email,
      password,
      role: role || 'employee'
    });

    // Generate token
    const token = generateToken(user.id, user.role);

    successResponse(res, 'User registered successfully', {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    }, STATUS_CODES.CREATED);

  } catch (error) {
    next(error);
  }
};

// Login
exports.login = async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'Validation failed', STATUS_CODES.BAD_REQUEST, errors.array());
    }

    const { email, password } = req.body;

    // Find user
    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      return errorResponse(res, 'Invalid credentials', STATUS_CODES.UNAUTHORIZED);
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated', STATUS_CODES.FORBIDDEN);
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid credentials', STATUS_CODES.UNAUTHORIZED);
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    successResponse(res, 'Login successful', {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });

  } catch (error) {
    next(error);
  }
};

// Get current user
exports.getMe = async (req, res, next) => {
  try {
    const user = await db.User.findByPk(req.user.id);
    
    if (!user) {
      return errorResponse(res, 'User not found', STATUS_CODES.NOT_FOUND);
    }

    successResponse(res, 'User fetched successfully', { user });
  } catch (error) {
    next(error);
  }
};