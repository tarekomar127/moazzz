const express = require('express');
const router = express.Router();
const c = require('./salary.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', authorize('admin'), c.getAllSalaries);
router.post('/', authorize('admin'), c.createSalary);
router.get('/teacher/:teacherId', authorize('admin', 'teacher'), c.getTeacherSalaries);
router.put('/:id', authorize('admin'), c.updateSalary);

module.exports = router;
