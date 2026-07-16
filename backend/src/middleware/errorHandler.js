const { error: apiError } = require('../utils/apiResponse');

/**
 * Global error handler. Must be the last middleware registered in app.js.
 * Handles Mongoose validation errors, cast errors, and generic server errors.
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return apiError(res, 'Validation failed', 400, errors);
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return apiError(res, `Invalid ${err.path}: ${err.value}`, 400);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return apiError(res, `${field} already exists`, 409);
  }

  // JWT errors (shouldn't reach here normally, caught in auth middleware)
  if (err.name === 'JsonWebTokenError') {
    return apiError(res, 'Invalid token', 401);
  }

  // Default 500
  return apiError(
    res,
    process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
    err.statusCode || 500
  );
};

module.exports = { errorHandler };
