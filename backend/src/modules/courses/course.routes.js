const express = require('express');
const router = express.Router();
const c = require('./course.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', c.getAllCourses);
router.post('/', authorize('admin', 'teacher'), c.createCourse);
router.get('/:id', c.getCourseById);
router.put('/:id', authorize('admin', 'teacher'), c.updateCourse);
router.delete('/:id', authorize('admin'), c.deleteCourse);

// Student self-enroll
router.post('/:id/enroll', authorize('student'), c.enrollStudent);
router.delete('/:id/enroll', authorize('student'), c.unenrollStudent);

// Teacher/admin manage students
router.post('/:id/students/:studentId', authorize('admin', 'teacher'), c.addStudentToCourse);
router.delete('/:id/students/:studentId', authorize('admin', 'teacher'), c.removeStudentFromCourse);

module.exports = router;
