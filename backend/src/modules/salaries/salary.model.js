const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'EGP',
  },
  month: {
    type: String,
    required: true, // "2026-03"
  },
  status: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending',
  },
  paidAt: {
    type: Date,
  },
  note: {
    type: String,
  },
}, { timestamps: true });

salarySchema.index({ teacherId: 1 });
salarySchema.index({ month: 1 });

module.exports = mongoose.model('Salary', salarySchema);
