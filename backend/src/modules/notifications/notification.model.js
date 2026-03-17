const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['homework', 'class_reminder', 'grade', 'payment', 'general'],
    default: 'general',
  },
  titleAr: String,
  titleEn: String,
  bodyAr: String,
  bodyEn: String,
  isRead: {
    type: Boolean,
    default: false,
  },
  link: String,
}, { timestamps: true });

notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
