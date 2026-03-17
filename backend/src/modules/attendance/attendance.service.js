const Attendance = require('./attendance.model');
const User = require('../users/user.model');
const { getPagination } = require('../../utils/pagination.util');

const POINTS_ATTENDANCE_WEEK = 15;

const recordAttendance = async (records, teacherId) => {
  // records: array of { studentId, courseId, date, status, note }
  const results = [];
  for (const record of records) {
    const query = { studentId: record.studentId, courseId: record.courseId, date: new Date(record.date) };
    const attendance = await Attendance.findOneAndUpdate(
      query,
      { ...record, teacherId, date: new Date(record.date) },
      { upsert: true, new: true }
    );
    results.push(attendance);
  }
  return results;
};

const getAllAttendance = async (query, user) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (user.role === 'student') filter.studentId = user.id;
  if (query.studentId && user.role !== 'student') filter.studentId = query.studentId;
  if (query.courseId) filter.courseId = query.courseId;
  if (query.date) {
    const d = new Date(query.date);
    filter.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
  }
  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate('studentId', 'name nameAr')
      .populate('courseId', 'title titleAr')
      .skip(skip).limit(limit).sort({ date: -1 }),
    Attendance.countDocuments(filter),
  ]);
  return { records, total, page, limit };
};

const getStudentAttendance = async (studentId) => {
  return Attendance.find({ studentId })
    .populate('courseId', 'title titleAr')
    .sort({ date: -1 });
};

const updateAttendance = async (id, data) => {
  const att = await Attendance.findByIdAndUpdate(id, data, { new: true });
  if (!att) {
    const err = new Error('attendance_not_found');
    err.statusCode = 404;
    throw err;
  }
  return att;
};

module.exports = { recordAttendance, getAllAttendance, getStudentAttendance, updateAttendance };
