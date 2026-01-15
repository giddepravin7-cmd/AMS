// middlewares/authMiddleware.js
const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');
const { STATUS_CODES } = require('../config/constants');
const { User } = require('../models');

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'No token provided', STATUS_CODES.UNAUTHORIZED);
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return errorResponse(res, 'Invalid or expired token', STATUS_CODES.UNAUTHORIZED);
    }

    // Check if user exists
    const user = await User.findByPk(decoded.id);
    
    if (!user || !user.isActive) {
      return errorResponse(res, 'User not found or inactive', STATUS_CODES.UNAUTHORIZED);
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return errorResponse(res, 'Authentication failed', STATUS_CODES.UNAUTHORIZED);
  }
};

// Authorization middleware (role-based)
const authorize = (roles = []) => {
  // roles can be a single role string or an array of roles
  const allowedRoles = typeof roles === 'string' ? [roles] : roles;
  
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', STATUS_CODES.UNAUTHORIZED);
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res, 
        'You do not have permission to access this resource', 
        STATUS_CODES.FORBIDDEN
      );
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};