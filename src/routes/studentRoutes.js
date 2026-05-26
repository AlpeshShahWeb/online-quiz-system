const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const resultController = require('../controllers/resultController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);
router.get('/dashboard', dashboardController.index);
router.get('/results', resultController.listByStudent);
router.get('/progress', resultController.progress);

module.exports = router;
