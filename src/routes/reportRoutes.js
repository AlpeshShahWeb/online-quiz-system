const express = require('express');
const resultController = require('../controllers/resultController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();
router.use(authenticate);
router.get('/', authorize('super_admin', 'institute_admin', 'teacher'), resultController.reportsDashboard);

module.exports = router;