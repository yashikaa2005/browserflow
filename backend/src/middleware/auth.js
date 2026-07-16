const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const { unauthorized } = require('../utils/apiResponse');

/**
 * Middleware: Verifies JWT and attaches req.user to the request.
 * Expects: Authorization: Bearer <token>
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return unauthorized(res, 'No authentication token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await User.findById(decoded.id);
    if (!user) {
      return unauthorized(res, 'User associated with this token no longer exists');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return unauthorized(res, 'Invalid token');
    }
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Token has expired. Please log in again.');
    }
    return unauthorized(res, 'Authentication failed');
  }
};

module.exports = { protect };
