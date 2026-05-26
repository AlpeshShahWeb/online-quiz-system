const express = require('express');
const resultController = require('../controllers/resultController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.get('/verify/:code', resultController.verifyCertificate);
router.use(authenticate);

router.get('/:id', authorize('super_admin', 'institute_admin', 'teacher', 'student'), resultController.show);
router.post('/:id/publish', authorize('super_admin', 'institute_admin', 'teacher'), resultController.publish);
router.post('/evaluate', authorize('teacher', 'institute_admin'), resultController.evaluateSubjective);
router.get('/:resultId/certificate', authorize('student', 'teacher', 'institute_admin'), resultController.downloadCertificate);
router.get('/student/:studentId/report', authorize('super_admin', 'institute_admin', 'teacher', 'student'), resultController.studentReport);
router.get('/exam/:examId/stats', authorize('super_admin', 'institute_admin', 'teacher'), resultController.examReport);

module.exports = router;
