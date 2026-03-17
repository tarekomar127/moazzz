const express = require('express');
const router = express.Router();
const c = require('./recitation.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const upload = require('../../config/multer');

router.use(authenticate);

router.get('/', c.getAllRecitations);
router.post('/', authorize('student'), upload.single('audio'), c.submitRecitation);
router.get('/:id/audio', c.streamAudio);
router.get('/:id', c.getRecitationById);
router.put('/:id/grade', authorize('teacher', 'admin'), c.gradeRecitation);
router.delete('/:id', authorize('admin', 'student'), c.deleteRecitation);

module.exports = router;
