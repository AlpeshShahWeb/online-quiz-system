const { Op } = require('sequelize');
const db = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config');
const {
  generateAccessToken,
  generateRefreshToken,
  generateEmailToken,
  generateResetToken,
} = require('../helpers/jwtHelper');
const { validateCaptcha } = require('../helpers/captchaHelper');
const emailService = require('./emailService');

class AuthService {
  async login({ identifier, password, captcha, sessionCaptcha }) {
    if (config.security.captchaEnabled && !validateCaptcha(sessionCaptcha, captcha)) {
      throw new AppError('Invalid CAPTCHA', 400);
    }

    const user = await db.User.findOne({
      where: {
        [Op.or]: [{ email: identifier }, { username: identifier }],
      },
      include: [{ model: db.Role, as: 'role' }, { model: db.Institute, as: 'institute' }],
    });

    if (!user) throw new AppError('Invalid credentials', 401);
    if (!user.isActive) throw new AppError('Account is deactivated', 403);
    if (user.isLocked()) throw new AppError('Account locked. Try again later.', 423);

    const isValid = await user.validatePassword(password);
    if (!isValid) {
      const attempts = user.failedLoginAttempts + 1;
      const updates = { failedLoginAttempts: attempts };
      if (attempts >= config.security.maxLoginAttempts) {
        updates.lockedUntil = new Date(Date.now() + config.security.lockoutDuration);
      }
      await user.update(updates);
      throw new AppError('Invalid credentials', 401);
    }

    await user.update({
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLogin: new Date(),
    });

    const accessToken = generateAccessToken({ ...user.toJSON(), roleName: user.role.name });
    const refreshTokenValue = generateRefreshToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db.RefreshToken.create({ userId: user.id, token: refreshTokenValue, expiresAt });

    return { user, accessToken, refreshToken: refreshTokenValue };
  }

  async register(data) {
    const existing = await db.User.findOne({
      where: { [Op.or]: [{ email: data.email }, { username: data.username }] },
    });
    if (existing) throw new AppError('Email or username already exists', 409);

    const role = await db.Role.findOne({ where: { name: data.role || 'student' } });
    if (!role) throw new AppError('Invalid role', 400);

    const verificationToken = generateEmailToken();
    const user = await db.User.create({
      ...data,
      roleId: role.id,
      emailVerificationToken: verificationToken,
    });

    await emailService.sendWelcomeEmail(user);
    return user;
  }

  async forgotPassword(email) {
    const user = await db.User.findOne({ where: { email } });
    if (!user) return { message: 'If email exists, reset link sent' };

    const token = generateResetToken();
    await user.update({
      passwordResetToken: token,
      passwordResetExpires: new Date(Date.now() + 3600000),
    });

    const resetUrl = `${config.app.url}/auth/reset-password/${token}`;
    await emailService.sendPasswordResetEmail(user, resetUrl);
    return { message: 'If email exists, reset link sent' };
  }

  async resetPassword(token, newPassword) {
    const user = await db.User.findOne({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { [Op.gt]: new Date() },
      },
    });
    if (!user) throw new AppError('Invalid or expired reset token', 400);

    await user.update({
      password: newPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
    });
    return { message: 'Password reset successful' };
  }

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await db.User.findByPk(userId);
    if (!user) throw new AppError('User not found', 404);

    const isValid = await user.validatePassword(currentPassword);
    if (!isValid) throw new AppError('Current password is incorrect', 400);

    await user.update({ password: newPassword });
    return { message: 'Password changed successfully' };
  }

  async refreshAccessToken(refreshToken) {
    const tokenRecord = await db.RefreshToken.findOne({
      where: { token: refreshToken, isRevoked: false, expiresAt: { [Op.gt]: new Date() } },
      include: [{ model: db.User, as: 'user', include: [{ model: db.Role, as: 'role' }] }],
    });

    if (!tokenRecord) throw new AppError('Invalid refresh token', 401);

    const accessToken = generateAccessToken({
      ...tokenRecord.user.toJSON(),
      roleName: tokenRecord.user.role.name,
    });
    return { accessToken };
  }

  async logout(refreshToken) {
    if (refreshToken) {
      await db.RefreshToken.update({ isRevoked: true }, { where: { token: refreshToken } });
    }
    return { message: 'Logged out successfully' };
  }
}

module.exports = new AuthService();
