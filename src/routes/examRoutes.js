const express = require('express');
const examController = require('../controllers/examController');
const { authenticate } = require('../middleware/auth');
const { authorize, instituteScope } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { examValidation } = require('../validations/authValidation');

const router = express.Router();

router.use(authenticate, instituteScope);

router.get('/', authorize('super_admin', 'institute_admin', 'teacher', 'student'), examController.list);
router.get('/create', authorize('super_admin', 'institute_admin', 'teacher'), examController.createForm);

router.get('/:id(\\d+)', authorize('super_admin', 'institute_admin', 'teacher', 'student'), examController.show);
router.post('/', authorize('super_admin', 'institute_admin', 'teacher'), examValidation, validate, examController.create);
router.post('/assign', authorize('super_admin', 'institute_admin', 'teacher'), examController.assign);
router.get('/:id/start', authorize('student'), examController.startAttempt);
router.post('/answers/save', authorize('student'), examController.saveAnswer);
router.post('/attempts/:attemptId/submit', authorize('student'), examController.submitAttempt);
router.post('/attempts/:attemptId/tab-switch', authorize('student'), examController.tabSwitch);

router.get('/:id(\\d+)/edit-questions', authorize('super_admin', 'institute_admin', 'teacher'), examController.editQuestionsForm);
router.post('/:id(\\d+)/edit-questions', authorize('super_admin', 'institute_admin', 'teacher'), examController.updateQuestions);
router.post('/:id(\\d+)/status', authorize('super_admin', 'institute_admin', 'teacher'), examController.changeStatus);
router.post('/:id(\\d+)/reset', authorize('super_admin', 'institute_admin', 'teacher'), examController.resetExam);

module.exports = router;
