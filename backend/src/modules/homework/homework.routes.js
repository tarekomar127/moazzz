const express = require('express');
const router = express.Router();
const c = require('./homework.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', c.getAllHomework);
router.post('/', authorize('teacher', 'admin'), c.createHomework);
router.get('/:id', c.getHomeworkById);
router.put('/:id', authorize('teacher', 'admin'), c.updateHomework);
router.delete('/:id', authorize('teacher', 'admin'), c.deleteHomework);
router.post('/:id/submit', authorize('student'), c.submitHomework);
router.put('/:id/grade/:studentId', authorize('teacher', 'admin'), c.gradeHomework);

module.exports = router;
