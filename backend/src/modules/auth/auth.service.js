const User = require('../users/user.model');
const { signToken } = require('../../config/jwt');

const register = async ({ name, nameAr, email, password, role, phone }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('user_exists');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.create({ name, nameAr, email, password, role: role || 'student', phone });
  const token = signToken({ id: user._id, role: user.role, email: user.email });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      nameAr: user.nameAr,
      email: user.email,
      role: user.role,
      phone: user.phone,
      badge: user.badge,
      points: user.points,
      preferredLang: user.preferredLang,
    },
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 401;
    throw err;
  }
  if (!user.isActive) {
    const err = new Error('account_inactive');
    err.statusCode = 403;
    throw err;
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('wrong_password');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken({ id: user._id, role: user.role, email: user.email });
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      nameAr: user.nameAr,
      email: user.email,
      role: user.role,
      phone: user.phone,
      badge: user.badge,
      points: user.points,
      preferredLang: user.preferredLang,
    },
  };
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 404;
    throw err;
  }
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    const err = new Error('wrong_password');
    err.statusCode = 401;
    throw err;
  }
  user.password = newPassword;
  await user.save();
};

module.exports = { register, login, getMe, changePassword };
