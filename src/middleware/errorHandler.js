const AppError = require('../utils/AppError');

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const notFound = (req, res, next) => {
  if (req.originalUrl.startsWith('/api/')) {
    return next(new AppError(`Route ${req.originalUrl} not found`, 404));
  }
  return res.status(404).render('pages/error', {
    title: '404 - Page Not Found',
    message: 'The page you are looking for does not exist.',
    statusCode: 404,
  });
};

const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors: err.errors || null,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }

  return res.status(statusCode).render('pages/error', {
    title: `Error ${statusCode}`,
    message,
    statusCode,
  });
};

module.exports = { asyncHandler, notFound, errorHandler };
