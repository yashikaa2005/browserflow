const authService = require('../services/authService');
const { success, created, error } = require('../utils/apiResponse');

const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    return created(res, {
      token,
      user: { _id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.body);
    return success(res, {
      token,
      user: { _id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  return success(res, {
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatarUrl: req.user.avatarUrl,
      createdAt: req.user.createdAt,
    },
  });
};

const updateMe = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    return success(res, { user });
  } catch (err) {
    next(err);
  }
};

// Placeholder for forgot password (email service out of MVP scope)
const forgotPassword = async (req, res) => {
  // In production: send reset email. In MVP: acknowledge without action.
  return success(res, {
    message: 'If an account exists with this email, a reset link has been sent.',
  });
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user._id, currentPassword, newPassword);
    return success(res, { message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, updateMe, forgotPassword, changePassword };
