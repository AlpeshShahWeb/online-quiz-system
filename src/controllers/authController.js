const authService = require('../services/authService');
const { generateCaptcha } = require('../helpers/captchaHelper');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const config = require('../config');

class AuthController {
  showLogin = asyncHandler(async (req, res) => {
    if (req.session.userId) return res.redirect('/dashboard');
    res.render('auth/login', { title: 'Login', error: null, captchaEnabled: config.security.captchaEnabled });
  });

  login = asyncHandler(async (req, res) => {
    const result = await authService.login({
      identifier: req.body.identifier,
      password: req.body.password,
      captcha: req.body.captcha,
      sessionCaptcha: req.session.captcha,
    });

    req.session.userId = result.user.id;
    req.session.accessToken = result.accessToken;
    req.session.captcha = null;

    if (req.body.remember) {
      res.cookie('accessToken', result.accessToken, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    }

    if (req.originalUrl.startsWith('/api/')) {
      return success(res, { user: { id: result.user.id, name: result.user.getFullName(), role: result.user.role.name }, accessToken: result.accessToken, refreshToken: result.refreshToken }, 'Login successful');
    }

    const roleRedirects = {
      super_admin: '/admin/dashboard',
      institute_admin: '/institute/dashboard',
      teacher: '/teacher/dashboard',
      student: '/student/dashboard',
    };
    res.redirect(roleRedirects[result.user.role.name] || '/dashboard');
  });

  logout = asyncHandler(async (req, res) => {
    await authService.logout(req.body.refreshToken);
    req.session.destroy();
    res.clearCookie('accessToken');
    if (req.originalUrl.startsWith('/api/')) return success(res, null, 'Logged out');
    res.redirect('/auth/login');
  });

  showForgotPassword = asyncHandler(async (req, res) => {
    res.render('auth/forgot-password', { title: 'Forgot Password', message: null });
  });

  forgotPassword = asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword(req.body.email);
    if (req.originalUrl.startsWith('/api/')) return success(res, null, result.message);
    res.render('auth/forgot-password', { title: 'Forgot Password', message: result.message });
  });

  showResetPassword = asyncHandler(async (req, res) => {
    res.render('auth/reset-password', { title: 'Reset Password', token: req.params.token, error: null });
  });

  resetPassword = asyncHandler(async (req, res) => {
    await authService.resetPassword(req.params.token, req.body.password);
    if (req.originalUrl.startsWith('/api/')) return success(res, null, 'Password reset successful');
    res.redirect('/auth/login?reset=success');
  });

  changePassword = asyncHandler(async (req, res) => {
    const result = await authService.changePassword(req.user.id, req.body);
    return success(res, null, result.message);
  });

  getCaptcha = asyncHandler(async (req, res) => {
    const captcha = generateCaptcha();
    req.session.captcha = captcha.text;
    res.type('svg');
    res.send(captcha.data);
  });

  refreshToken = asyncHandler(async (req, res) => {
    const result = await authService.refreshAccessToken(req.body.refreshToken);
    return success(res, result, 'Token refreshed');
  });
}

module.exports = new AuthController();
