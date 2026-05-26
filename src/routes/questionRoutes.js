const express = require('express');
const multer = require('multer');
const path = require('path');
const questionController = require('../controllers/questionController');
const { authenticate } = require('../middleware/auth');
const { authorize, instituteScope } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { questionValidation } = require('../validations/authValidation');
const config = require('../config');

const storage = multer.diskStorage({
  destination: config.upload.path,
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: config.upload.maxFileSize } });

const router = express.Router();

router.use(authenticate, instituteScope);

// Routes
router.get('/', authorize('super_admin', 'institute_admin', 'teacher'), (_req, res) => res.redirect('/questions/banks'));
router.get('/banks', authorize('super_admin', 'institute_admin', 'teacher'), questionController.listBanks);
router.get('/banks/create', authorize('super_admin', 'institute_admin', 'teacher'), questionController.showCreateBank);
router.post('/banks', authorize('super_admin', 'institute_admin', 'teacher'), questionController.createBank);
router.get('/banks/:bankId', authorize('super_admin', 'institute_admin', 'teacher'), questionController.listQuestions);
router.post('/', authorize('super_admin', 'institute_admin', 'teacher'), questionValidation, validate, questionController.create);
router.post('/bulk-upload', authorize('super_admin', 'institute_admin', 'teacher'), upload.single('file'), questionController.bulkUpload);
router.get('/create', authorize('super_admin', 'institute_admin', 'teacher'), questionController.showCreateForm);
router.get('/:id(\\d+)', authorize('super_admin', 'institute_admin', 'teacher'), questionController.show);
router.get('/:id(\\d+)/edit', authorize('super_admin', 'institute_admin', 'teacher'), questionController.showEditForm);
router.post('/:id(\\d+)', authorize('super_admin', 'institute_admin', 'teacher'), questionController.update);
router.post('/:id(\\d+)/delete', authorize('super_admin', 'institute_admin', 'teacher'), questionController.delete);

module.exports = router;
