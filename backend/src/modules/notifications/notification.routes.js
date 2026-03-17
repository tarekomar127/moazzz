const express = require('express');
const router = express.Router();
const c = require('./notification.controller');
const authenticate = require('../../middleware/auth.middleware');

router.use(authenticate);

router.get('/', c.getUserNotifications);
router.put('/read-all', c.markAllAsRead);
router.put('/:id/read', c.markAsRead);

module.exports = router;
