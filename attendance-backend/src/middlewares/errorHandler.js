const { STATUS_CODES } = require('../config/constants');

module.exports = (err, req, res, next) => {
  console.error('Error:', err);

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    return res.status(STATUS_CODES.BAD_REQUEST).json({
      success: false,
      message: 'Validation error',
      errors: err.errors.map(e => ({ field: e.path, message: e.message }))
    });
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(STATUS_CODES.BAD_REQUEST).json({
      success: false,
      message: 'Duplicate entry',
      errors: err.errors.map(e => ({ field: e.path, message: e.message }))
    });
  }

  // Default error
  res.status(err.statusCode || STATUS_CODES.SERVER_ERROR).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
