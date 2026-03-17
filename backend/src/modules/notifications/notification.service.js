const Notification = require('./notification.model');
const { getPagination } = require('../../utils/pagination.util');

const getUserNotifications = async (userId, query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { userId };
  if (query.isRead !== undefined) filter.isRead = query.isRead === 'true';
  const [notifications, total] = await Promise.all([
    Notification.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Notification.countDocuments(filter),
  ]);
  const unreadCount = await Notification.countDocuments({ userId, isRead: false });
  return { notifications, total, page, limit, unreadCount };
};

const markAsRead = async (id, userId) => {
  return Notification.findOneAndUpdate({ _id: id, userId }, { isRead: true }, { new: true });
};

const markAllAsRead = async (userId) => {
  return Notification.updateMany({ userId, isRead: false }, { isRead: true });
};

const createNotification = async (data) => {
  return Notification.create(data);
};

// Helper to send notification to multiple users
const sendToUsers = async (userIds, notification) => {
  const docs = userIds.map(userId => ({ ...notification, userId }));
  return Notification.insertMany(docs);
};

module.exports = { getUserNotifications, markAsRead, markAllAsRead, createNotification, sendToUsers };
