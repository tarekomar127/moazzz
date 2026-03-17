const Course = require('./course.model');
const { getPagination } = require('../../utils/pagination.util');

const getAllCourses = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
  if (query.teacherId) filter.teacherId = query.teacherId;
  if (query.level) filter.level = query.level;
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { titleAr: { $regex: query.search, $options: 'i' } },
    ];
  }
  const [courses, total] = await Promise.all([
    Course.find(filter).populate('teacherId', 'name nameAr email').skip(skip).limit(limit).sort({ createdAt: -1 }),
    Course.countDocuments(filter),
  ]);
  return { courses, total, page, limit };
};

const getCourseById = async (id) => {
  const course = await Course.findById(id)
    .populate('teacherId', 'name nameAr email')
    .populate('students', 'name nameAr email');
  if (!course) {
    const err = new Error('course_not_found');
    err.statusCode = 404;
    throw err;
  }
  return course;
};

const createCourse = async (data) => {
  return Course.create(data);
};

const updateCourse = async (id, data, userId, role) => {
  const course = await Course.findById(id);
  if (!course) {
    const err = new Error('course_not_found');
    err.statusCode = 404;
    throw err;
  }
  if (role === 'teacher' && course.teacherId.toString() !== userId) {
    const err = new Error('forbidden');
    err.statusCode = 403;
    throw err;
  }
  Object.assign(course, data);
  return course.save();
};

const deleteCourse = async (id) => {
  const course = await Course.findByIdAndDelete(id);
  if (!course) {
    const err = new Error('course_not_found');
    err.statusCode = 404;
    throw err;
  }
};

const enrollStudent = async (courseId, studentId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const err = new Error('course_not_found');
    err.statusCode = 404;
    throw err;
  }
  if (course.students.includes(studentId)) {
    const err = new Error('already_enrolled');
    err.statusCode = 400;
    throw err;
  }
  if (course.students.length >= course.maxStudents) {
    const err = new Error('course_full');
    err.statusCode = 400;
    throw err;
  }
  course.students.push(studentId);
  return course.save();
};

const unenrollStudent = async (courseId, studentId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const err = new Error('course_not_found');
    err.statusCode = 404;
    throw err;
  }
  const idx = course.students.indexOf(studentId);
  if (idx === -1) {
    const err = new Error('not_enrolled');
    err.statusCode = 400;
    throw err;
  }
  course.students.splice(idx, 1);
  return course.save();
};

const addStudentToCourse = async (courseId, studentId) => {
  return enrollStudent(courseId, studentId);
};

const removeStudentFromCourse = async (courseId, studentId) => {
  return unenrollStudent(courseId, studentId);
};

module.exports = {
  getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse,
  enrollStudent, unenrollStudent, addStudentToCourse, removeStudentFromCourse,
};
