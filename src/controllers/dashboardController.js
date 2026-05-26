const dashboardService = require('../services/dashboardService');
const notificationService = require('../services/notificationService');
const { asyncHandler } = require('../middleware/errorHandler');

class DashboardController {
  index = asyncHandler(async (req, res) => {
    const instituteId = req.user.role?.name === 'super_admin' ? null : req.user.instituteId;
    const stats = await dashboardService.getStats(instituteId);
    const dailyAttempts = await dashboardService.getDailyAttempts(instituteId);
    const unreadNotifications = await notificationService.getUnreadCount(req.user.id);

    const role = req.user.role?.name;
    const viewMap = {
      super_admin: 'admin/dashboard',
      institute_admin: 'institute/dashboard',
      teacher: 'teacher/dashboard',
      student: 'student/dashboard',
    };

    res.render(viewMap[role] || 'dashboard/index', {
      title: 'Dashboard',
      stats,
      dailyAttempts,
      unreadNotifications,
      user: req.user,
    });
  });
}

module.exports = new DashboardController();
