const mongoose = require('mongoose');

const recitationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
  },
  surah: {
    type: Number,
    required: [true, 'Surah number is required'],
    min: 1,
    max: 114,
  },
  fromAyah: {
    type: Number,
    required: [true, 'Starting ayah is required'],
    min: 1,
  },
  toAyah: {
    type: Number,
    required: [true, 'Ending ayah is required'],
    min: 1,
  },
  pages: {
    from: Number,
    to: Number,
  },
  audioFile: {
    type: String,
  },
  duration: {
    type: Number, // seconds
  },
  grade: {
    type: Number,
    min: 0,
    max: 10,
  },
  feedback: {
    type: String,
  },
  feedbackAr: {
    type: String,
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'graded'],
    default: 'pending',
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

recitationSchema.index({ studentId: 1 });
recitationSchema.index({ teacherId: 1 });
recitationSchema.index({ courseId: 1 });
recitationSchema.index({ status: 1 });

module.exports = mongoose.model('Recitation', recitationSchema);
