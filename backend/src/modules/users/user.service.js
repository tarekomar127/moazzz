const User = require('./user.model');
const { getPagination } = require('../../utils/pagination.util');

const getAllUsers = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }
  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);
  return { users, total, page, limit };
};

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const createUser = async (data) => {
  const existing = await User.findOne({ email: data.email });
  if (existing) {
    const err = new Error('user_exists');
    err.statusCode = 400;
    throw err;
  }
  return User.create(data);
};

const updateUser = async (id, data) => {
  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const err = new Error('user_not_found');
    err.statusCode = 404;
    throw err;
  }
};

const getUserStats = async (userId) => {
  const Recitation = require('../recitations/recitation.model');
  const Attendance = require('../attendance/attendance.model');

  const [recitations, attendance, user] = await Promise.all([
    Recitation.find({ studentId: userId }),
    Attendance.find({ studentId: userId }),
    User.findById(userId),
  ]);

  const gradedRecitations = recitations.filter(r => r.grade !== undefined);
  const avgGrade = gradedRecitations.length
    ? gradedRecitations.reduce((sum, r) => sum + r.grade, 0) / gradedRecitations.length
    : 0;

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const attendanceRate = attendance.length ? Math.round((presentCount / attendance.length) * 100) : 0;

  return {
    totalRecitations: recitations.length,
    gradedRecitations: gradedRecitations.length,
    averageGrade: Math.round(avgGrade * 10) / 10,
    totalAttendance: attendance.length,
    presentCount,
    attendanceRate,
    points: user ? user.points : 0,
    badge: user ? user.badge : 'bronze',
  };
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getUserStats };
