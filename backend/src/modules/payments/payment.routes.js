const express = require('express');
const router = express.Router();
const c = require('./payment.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', authorize('admin'), c.getAllPayments);
router.post('/', authorize('admin'), c.createPayment);
router.get('/student/:studentId', authorize('admin', 'student'), c.getStudentPayments);
router.get('/:id', authorize('admin', 'student'), c.getPaymentById);
router.put('/:id', authorize('admin'), c.updatePayment);

module.exports = router;
