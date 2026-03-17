const paymentService = require('./payment.service');
const { success, error, paginate } = require('../../utils/response.util');

const getAllPayments = async (req, res, next) => {
  try {
    const { payments, total, page, limit } = await paymentService.getAllPayments(req.query);
    return paginate(res, payments, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getPaymentById = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);
    return success(res, payment, 'success', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const createPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.createPayment(req.body);
    return success(res, payment, 'payment_created', 201, req.lang);
  } catch (err) { next(err); }
};

const updatePayment = async (req, res, next) => {
  try {
    const payment = await paymentService.updatePayment(req.params.id, req.body);
    return success(res, payment, 'payment_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const getStudentPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getStudentPayments(req.params.studentId);
    return success(res, payments, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

module.exports = { getAllPayments, getPaymentById, createPayment, updatePayment, getStudentPayments };
