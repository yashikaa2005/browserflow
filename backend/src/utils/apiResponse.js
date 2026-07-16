/**
 * Standardised API response helpers.
 * All responses follow: { success, data?, message?, errors? }
 */

const success = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({ success: true, data });
};

const created = (res, data) => {
  return success(res, data, 201);
};

const error = (res, message, statusCode = 500, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

const notFound = (res, message = 'Resource not found') => {
  return error(res, message, 404);
};

const unauthorized = (res, message = 'Unauthorized') => {
  return error(res, message, 401);
};

const forbidden = (res, message = 'Forbidden') => {
  return error(res, message, 403);
};

const badRequest = (res, message, errors = null) => {
  return error(res, message, 400, errors);
};

module.exports = { success, created, error, notFound, unauthorized, forbidden, badRequest };
