const db = require('../models');

const logActivity = (action, entityType = null) => async (req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = (body) => {
    if (res.statusCode < 400 && req.user) {
      db.ActivityLog.create({
        userId: req.user.id,
        instituteId: req.user.instituteId,
        action,
        entityType,
        entityId: req.params.id ? parseInt(req.params.id, 10) : null,
        description: `${action} by ${req.user.getFullName()}`,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: { method: req.method, url: req.originalUrl },
      }).catch(() => {});
    }
    return originalJson(body);
  };

  next();
};

module.exports = logActivity;
