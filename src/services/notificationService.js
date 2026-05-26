const db = require('../models');

const createNotification = async ({ userId, title, message, type = 'info', link = null, metadata = {} }) => {
  return db.Notification.create({ userId, title, message, type, link, metadata });
};

const notifyExamAssigned = async (userId, exam) => {
  return createNotification({
    userId,
    title: 'Exam Assigned',
    message: `You have been assigned: ${exam.title}`,
    type: 'exam',
    link: `/student/exams/${exam.id}`,
    metadata: { examId: exam.id },
  });
};

const notifyResultPublished = async (userId, exam, result) => {
  return createNotification({
    userId,
    title: 'Result Published',
    message: `Results for ${exam.title}: ${result.percentage}%`,
    type: 'result',
    link: `/student/results/${result.id}`,
    metadata: { resultId: result.id, examId: exam.id },
  });
};

const getUnreadCount = async (userId) => {
  return db.Notification.count({ where: { userId, isRead: false } });
};

const markAsRead = async (id, userId) => {
  const notification = await db.Notification.findOne({ where: { id, userId } });
  if (notification) {
    await notification.update({ isRead: true, readAt: new Date() });
  }
  return notification;
};

const markAllAsRead = async (userId) => {
  return db.Notification.update(
    { isRead: true, readAt: new Date() },
    { where: { userId, isRead: false } }
  );
};

module.exports = {
  createNotification,
  notifyExamAssigned,
  notifyResultPublished,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
