const express = require('express');
const authRoutes = require('./authRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const examRoutes = require('./examRoutes');
const questionRoutes = require('./questionRoutes');
const resultRoutes = require('./resultRoutes');
const adminRoutes = require('./adminRoutes');
const instituteRoutes = require('./instituteRoutes');
const notificationRoutes = require('./notificationRoutes');
const studentRoutes = require('./studentRoutes');
const teacherRoutes = require('./teacherRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/exams', examRoutes);
router.use('/questions', questionRoutes);
router.use('/results', resultRoutes);
router.use('/admin', adminRoutes);
router.use('/institute', instituteRoutes);
router.use('/notifications', notificationRoutes);
router.use('/student', studentRoutes);
router.use('/teacher', teacherRoutes);
router.use('/reports', reportRoutes);

// API prefix
const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/exams', examRoutes);
apiRouter.use('/questions', questionRoutes);
apiRouter.use('/results', resultRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/institute', instituteRoutes);
apiRouter.use('/notifications', notificationRoutes);

router.use('/api/v1', apiRouter);

module.exports = router;
