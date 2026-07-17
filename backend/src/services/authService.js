const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 12;

/**
 * Registers a new user.
 * @param {{ name, email, password }} data
 * @returns {{ user, token }}
 */
const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  const token = signToken(user._id);

  return { user, token };
};

/**
 * Authenticates an existing user.
 * @param {{ email, password }} data
 * @returns {{ user, token }}
 */
const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken(user._id);

  // Remove passwordHash from returned object
  user.passwordHash = undefined;
  return { user, token };
};

/**
 * Updates user profile fields.
 * @param {string} userId
 * @param {{ name?, avatarUrl? }} updates
 * @returns {User}
 */
const updateProfile = async (userId, updates) => {
  const allowedFields = ['name', 'avatarUrl'];
  const safeUpdates = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) safeUpdates[field] = updates[field];
  });

  return User.findByIdAndUpdate(userId, safeUpdates, { new: true, runValidators: true });
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Incorrect current password');
    err.statusCode = 400;
    throw err;
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();
};

module.exports = { register, login, updateProfile, changePassword };
