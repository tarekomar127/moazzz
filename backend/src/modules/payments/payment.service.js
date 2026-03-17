const Payment = require('./payment.model');
const { getPagination } = require('../../utils/pagination.util');

const getAllPayments = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.studentId) filter.studentId = query.studentId;
  if (query.status) filter.status = query.status;
  if (query.month) filter.month = query.month;
  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('studentId', 'name nameAr email')
      .populate('courseId', 'title titleAr')
      .skip(skip).limit(limit).sort({ createdAt: -1 }),
    Payment.countDocuments(filter),
  ]);
  return { payments, total, page, limit };
};

const getPaymentById = async (id) => {
  const payment = await Payment.findById(id)
    .populate('studentId', 'name nameAr email')
    .populate('courseId', 'title titleAr');
  if (!payment) {
    const err = new Error('payment_not_found');
    err.statusCode = 404;
    throw err;
  }
  return payment;
};

const createPayment = async (data) => {
  return Payment.create(data);
};

const updatePayment = async (id, data) => {
  if (data.status === 'paid' && !data.paymentDate) data.paymentDate = new Date();
  const payment = await Payment.findByIdAndUpdate(id, data, { new: true });
  if (!payment) {
    const err = new Error('payment_not_found');
    err.statusCode = 404;
    throw err;
  }
  return payment;
};

const getStudentPayments = async (studentId) => {
  return Payment.find({ studentId })
    .populate('courseId', 'title titleAr')
    .sort({ createdAt: -1 });
};

module.exports = { getAllPayments, getPaymentById, createPayment, updatePayment, getStudentPayments };
