const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'EGP',
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'cancelled'],
    default: 'pending',
  },
  paymentDate: {
    type: Date,
  },
  dueDate: {
    type: Date,
  },
  month: {
    type: String, // "2026-03"
  },
  method: {
    type: String,
    enum: ['cash', 'bank_transfer', 'online'],
  },
  receiptNumber: {
    type: String,
  },
  note: {
    type: String,
  },
}, { timestamps: true });

paymentSchema.index({ studentId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
