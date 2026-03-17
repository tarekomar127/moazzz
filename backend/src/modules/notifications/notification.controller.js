const notificationService = require('./notification.service');
const { success, paginate } = require('../../utils/response.util');

const getUserNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getUserNotifications(req.user.id, req.query);
    return res.json({
      success: true,
      data: result.notifications,
      unreadCount: result.unreadCount,
      pagination: { total: result.total, page: result.page, limit: result.limit, pages: Math.ceil(result.total / result.limit) },
    });
  } catch (err) { next(err); }
};

const markAsRead = async (req, res, next) => {
  try {
    await notificationService.markAsRead(req.params.id, req.user.id);
    return success(res, null, 'notification_read', 200, req.lang);
  } catch (err) { next(err); }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user.id);
    return success(res, null, 'notifications_read', 200, req.lang);
  } catch (err) { next(err); }
};

module.exports = { getUserNotifications, markAsRead, markAllAsRead };
