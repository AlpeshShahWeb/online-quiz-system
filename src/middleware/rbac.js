const AppError = require('../utils/AppError');

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  const userRole = req.user.role?.name;
  if (!roles.includes(userRole)) {
    return next(new AppError('Access denied. Insufficient permissions.', 403));
  }

  next();
};

const instituteScope = (req, _res, next) => {
  if (req.user.role?.name === 'super_admin') {
    req.instituteFilter = {};
  } else if (req.user.instituteId) {
    req.instituteFilter = { instituteId: req.user.instituteId };
  } else {
    return next(new AppError('Institute context required', 403));
  }
  next();
};

module.exports = { authorize, instituteScope };
