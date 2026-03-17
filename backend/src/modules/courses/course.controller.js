const courseService = require('./course.service');
const { success, error, paginate } = require('../../utils/response.util');

const getAllCourses = async (req, res, next) => {
  try {
    const { courses, total, page, limit } = await courseService.getAllCourses(req.query);
    return paginate(res, courses, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    return success(res, course, 'success', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const createCourse = async (req, res, next) => {
  try {
    if (req.user.role === 'teacher') req.body.teacherId = req.user.id;
    const course = await courseService.createCourse(req.body);
    return success(res, course, 'course_created', 201, req.lang);
  } catch (err) { next(err); }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body, req.user.id, req.user.role);
    return success(res, course, 'course_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.params.id);
    return success(res, null, 'course_deleted', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const enrollStudent = async (req, res, next) => {
  try {
    await courseService.enrollStudent(req.params.id, req.user.id);
    return success(res, null, 'enrolled', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const unenrollStudent = async (req, res, next) => {
  try {
    await courseService.unenrollStudent(req.params.id, req.user.id);
    return success(res, null, 'unenrolled', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const addStudentToCourse = async (req, res, next) => {
  try {
    await courseService.addStudentToCourse(req.params.id, req.params.studentId);
    return success(res, null, 'student_added', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const removeStudentFromCourse = async (req, res, next) => {
  try {
    await courseService.removeStudentFromCourse(req.params.id, req.params.studentId);
    return success(res, null, 'student_removed', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

module.exports = {
  getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse,
  enrollStudent, unenrollStudent, addStudentToCourse, removeStudentFromCourse,
};
