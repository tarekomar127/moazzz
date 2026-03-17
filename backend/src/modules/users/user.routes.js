const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', authorize('admin'), userController.getAllUsers);
router.post('/', authorize('admin'), userController.createUser);
router.get('/:id/stats', authorize('admin', 'teacher', 'student'), userController.getUserStats);
router.get('/:id', authorize('admin', 'teacher', 'student'), userController.getUserById);
router.put('/:id', authorize('admin', 'student'), userController.updateUser);
router.delete('/:id', authorize('admin'), userController.deleteUser);

module.exports = router;
