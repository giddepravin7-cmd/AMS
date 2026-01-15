const { errorResponse } = require('../utils/response');
const { STATUS_CODES } = require('../config/constants');

module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', STATUS_CODES.UNAUTHORIZED);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(res, 'Access denied', STATUS_CODES.FORBIDDEN);
    }

    next();
  };
};
