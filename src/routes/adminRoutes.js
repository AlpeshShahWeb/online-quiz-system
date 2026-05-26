const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate, authorize('super_admin'));

router.get('/dashboard', (_req, res) => res.redirect('/dashboard'));
router.get('/institutes', adminController.listInstitutes);
router.post('/institutes', adminController.createInstitute);
router.get('/plans', adminController.listPlans);
router.get('/users', adminController.listUsers);
router.post('/users', adminController.createUser);
router.get('/users/:id/edit', adminController.editUser);
router.post('/users/:id', adminController.updateUser);
router.post('/users/delete/:id', adminController.deleteUser);
router.get('/users/delete/:id', adminController.deleteUser);
router.post('/backup', adminController.backupDatabase);
router.get('/settings', adminController.getSettings);

module.exports = router;
