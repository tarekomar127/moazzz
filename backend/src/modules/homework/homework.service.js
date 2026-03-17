const Homework = require('./homework.model');
const { getPagination } = require('../../utils/pagination.util');

const getAllHomework = async (query, user) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (user.role === 'teacher') filter.teacherId = user.id;
  if (query.courseId) filter.courseId = query.courseId;

  const [homeworks, total] = await Promise.all([
    Homework.find(filter)
      .populate('courseId', 'title titleAr')
      .populate('teacherId', 'name nameAr')
      .skip(skip).limit(limit).sort({ createdAt: -1 }),
    Homework.countDocuments(filter),
  ]);
  return { homeworks, total, page, limit };
};

const getHomeworkById = async (id) => {
  const hw = await Homework.findById(id)
    .populate('courseId', 'title titleAr')
    .populate('teacherId', 'name nameAr');
  if (!hw) {
    const err = new Error('homework_not_found');
    err.statusCode = 404;
    throw err;
  }
  return hw;
};

const createHomework = async (data) => {
  return Homework.create(data);
};

const updateHomework = async (id, data) => {
  const hw = await Homework.findByIdAndUpdate(id, data, { new: true });
  if (!hw) {
    const err = new Error('homework_not_found');
    err.statusCode = 404;
    throw err;
  }
  return hw;
};

const deleteHomework = async (id) => {
  const hw = await Homework.findByIdAndDelete(id);
  if (!hw) {
    const err = new Error('homework_not_found');
    err.statusCode = 404;
    throw err;
  }
};

const submitHomework = async (homeworkId, studentId) => {
  const hw = await Homework.findById(homeworkId);
  if (!hw) {
    const err = new Error('homework_not_found');
    err.statusCode = 404;
    throw err;
  }
  const existing = hw.submissions.find(s => s.studentId?.toString() === studentId);
  if (existing) {
    existing.status = 'submitted';
    existing.submittedAt = new Date();
  } else {
    hw.submissions.push({ studentId, status: 'submitted', submittedAt: new Date() });
  }
  return hw.save();
};

const gradeHomework = async (homeworkId, studentId, { grade, feedback }) => {
  const hw = await Homework.findById(homeworkId);
  if (!hw) {
    const err = new Error('homework_not_found');
    err.statusCode = 404;
    throw err;
  }
  const submission = hw.submissions.find(s => s.studentId?.toString() === studentId);
  if (submission) {
    submission.grade = grade;
    submission.feedback = feedback;
    submission.status = 'graded';
  }
  return hw.save();
};

module.exports = {
  getAllHomework, getHomeworkById, createHomework, updateHomework,
  deleteHomework, submitHomework, gradeHomework,
};
