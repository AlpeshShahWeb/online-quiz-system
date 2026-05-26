const notificationService = require('../services/notificationService');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const db = require('../models');

class NotificationController {
  list = asyncHandler(async (req, res) => {
    const notifications = await db.Notification.findAll({
      where: { userId: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50,
    });
    if (req.originalUrl.startsWith('/api/')) return success(res, notifications);
    res.render('notifications/list', { title: 'Notifications', notifications });
  });

  markRead = asyncHandler(async (req, res) => {
    await notificationService.markAsRead(req.params.id, req.user.id);
    return success(res, null, 'Marked as read');
  });

  markAllRead = asyncHandler(async (req, res) => {
    await notificationService.markAllAsRead(req.user.id);
    return success(res, null, 'All marked as read');
  });

  unreadCount = asyncHandler(async (req, res) => {
    const count = await notificationService.getUnreadCount(req.user.id);
    return success(res, { count });
  });
}

module.exports = new NotificationController();
