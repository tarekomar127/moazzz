const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['pending', 'submitted', 'graded'],
    default: 'pending',
  },
  submittedAt: Date,
  grade: Number,
  feedback: String,
}, { _id: false });

const homeworkSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  titleAr: {
    type: String,
  },
  description: {
    type: String,
  },
  surahFrom: Number,
  ayahFrom: Number,
  surahTo: Number,
  ayahTo: Number,
  dueDate: {
    type: Date,
  },
  submissions: [submissionSchema],
}, { timestamps: true });

homeworkSchema.index({ courseId: 1 });
homeworkSchema.index({ teacherId: 1 });

module.exports = mongoose.model('Homework', homeworkSchema);
