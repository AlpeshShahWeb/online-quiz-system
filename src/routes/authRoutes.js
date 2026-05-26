const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { loginValidation, changePasswordValidation } = require('../validations/authValidation');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/login', authController.showLogin);
router.post('/login', loginValidation, validate, authController.login);
router.get('/logout', authController.logout);
router.post('/logout', authController.logout);
router.get('/forgot-password', authController.showForgotPassword);
router.post('/forgot-password', authController.forgotPassword);
router.get('/reset-password/:token', authController.showResetPassword);
router.post('/reset-password/:token', authController.resetPassword);
router.get('/captcha', authController.getCaptcha);
router.post('/refresh-token', authController.refreshToken);
router.post('/change-password', authenticate, changePasswordValidation, validate, authController.changePassword);

module.exports = router;
