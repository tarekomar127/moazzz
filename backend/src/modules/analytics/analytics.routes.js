const express = require('express');
const router = express.Router();
const c = require('./analytics.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/dashboard', authorize('admin'), c.getAdminDashboard);
router.get('/leaderboard', c.getLeaderboard);
router.get('/students', authorize('admin', 'teacher'), c.getStudentAnalytics);
router.get('/attendance', authorize('admin', 'teacher'), c.getAttendanceAnalytics);
router.get('/payments', authorize('admin'), c.getPaymentAnalytics);

module.exports = router;
