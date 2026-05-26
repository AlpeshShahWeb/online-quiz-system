const express = require('express');
const instituteController = require('../controllers/instituteController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate, authorize('institute_admin'));

// Dashboard redirect
router.get('/dashboard', (_req, res) => res.redirect('/dashboard'));

// Teacher routes
router.get('/teachers', instituteController.listTeachers);
router.get('/teachers/create', instituteController.showCreateTeacher);
router.post('/teachers', instituteController.createTeacher);
router.get('/teachers/:id/edit', instituteController.showEditTeacher);
router.post('/teachers/:id', instituteController.updateTeacher);

// Student routes
router.get('/students', instituteController.listStudents);
router.get('/students/create', instituteController.showCreateStudent);
router.post('/students', instituteController.createStudent);
router.get('/students/:id/edit', instituteController.showEditStudent);
router.post('/students/:id', instituteController.updateStudent);

// Class routes
router.get('/classes', instituteController.listClasses);
router.get('/classes/create', instituteController.showCreateClass);
router.post('/classes', instituteController.createClass);
router.get('/classes/:id/edit', instituteController.showEditClass);
router.post('/classes/:id', instituteController.updateClass);

// Subject routes
router.get('/subjects', instituteController.listSubjects);
router.get('/subjects/create', instituteController.showCreateForm);
router.post('/subjects', instituteController.createSubject);
router.get('/subjects/:id/edit', instituteController.showEditSubject);
router.post('/subjects/:id', instituteController.updateSubject);

module.exports = router;
