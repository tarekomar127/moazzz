const Recitation = require('./recitation.model');
const User = require('../users/user.model');
const { getPagination } = require('../../utils/pagination.util');
const path = require('path');
const fs = require('fs');

const POINTS_SUBMIT = 5;
const POINTS_GRADE_A = 20;

const submitRecitation = async (data, file) => {
  const recitationData = { ...data };
  if (file) {
    recitationData.audioFile = file.path;
    recitationData.duration = data.duration ? parseInt(data.duration) : undefined;
  }
  const recitation = await Recitation.create(recitationData);

  // Award points for submission
  await User.findByIdAndUpdate(data.studentId, { $inc: { points: POINTS_SUBMIT } });
  const user = await User.findById(data.studentId);
  if (user) { user.updateBadge(); await user.save(); }

  return recitation;
};

const getAllRecitations = async (query, user) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (user.role === 'student') filter.studentId = user.id;
  else if (user.role === 'teacher') filter.teacherId = user.id;
  if (query.studentId && user.role !== 'student') filter.studentId = query.studentId;
  if (query.courseId) filter.courseId = query.courseId;
  if (query.status) filter.status = query.status;

  const [recitations, total] = await Promise.all([
    Recitation.find(filter)
      .populate('studentId', 'name nameAr')
      .populate('teacherId', 'name nameAr')
      .populate('courseId', 'title titleAr')
      .skip(skip).limit(limit).sort({ submittedAt: -1 }),
    Recitation.countDocuments(filter),
  ]);
  return { recitations, total, page, limit };
};

const getRecitationById = async (id) => {
  const rec = await Recitation.findById(id)
    .populate('studentId', 'name nameAr email')
    .populate('teacherId', 'name nameAr')
    .populate('courseId', 'title titleAr');
  if (!rec) {
    const err = new Error('recitation_not_found');
    err.statusCode = 404;
    throw err;
  }
  return rec;
};

const gradeRecitation = async (id, { grade, feedback, feedbackAr }, teacherId) => {
  const rec = await Recitation.findById(id);
  if (!rec) {
    const err = new Error('recitation_not_found');
    err.statusCode = 404;
    throw err;
  }
  rec.grade = grade;
  rec.feedback = feedback;
  rec.feedbackAr = feedbackAr;
  rec.teacherId = teacherId;
  rec.status = 'graded';
  await rec.save();

  // Bonus points for grade >= 8
  if (grade >= 8) {
    await User.findByIdAndUpdate(rec.studentId, { $inc: { points: POINTS_GRADE_A } });
    const user = await User.findById(rec.studentId);
    if (user) { user.updateBadge(); await user.save(); }
  }

  return rec;
};

const deleteRecitation = async (id) => {
  const rec = await Recitation.findByIdAndDelete(id);
  if (!rec) {
    const err = new Error('recitation_not_found');
    err.statusCode = 404;
    throw err;
  }
  // Delete audio file if exists
  if (rec.audioFile && fs.existsSync(rec.audioFile)) {
    fs.unlinkSync(rec.audioFile);
  }
};

module.exports = {
  submitRecitation, getAllRecitations, getRecitationById, gradeRecitation, deleteRecitation,
};
