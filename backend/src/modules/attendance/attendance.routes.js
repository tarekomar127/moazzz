const express = require('express');
const router = express.Router();
const c = require('./attendance.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', authorize('admin', 'teacher', 'student'), c.getAllAttendance);
router.post('/', authorize('teacher', 'admin'), c.recordAttendance);
router.put('/:id', authorize('teacher', 'admin'), c.updateAttendance);
router.get('/student/:studentId', authorize('admin', 'teacher', 'student'), c.getStudentAttendance);

module.exports = router;
