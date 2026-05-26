const jwt = require('jsonwebtoken');
const config = require('../config');
const db = require('../models');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.session?.accessToken) {
      token = req.session.accessToken;
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      if (req.originalUrl.startsWith('/api/')) {
        throw new AppError('Authentication required', 401);
      }
      return res.redirect('/auth/login');
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await db.User.findByPk(decoded.id, {
      include: [
        { model: db.Role, as: 'role' },
        { model: db.Institute, as: 'institute' },
        { model: db.Student, as: 'student' },
        { model: db.Teacher, as: 'teacher' },
      ],
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid or inactive user', 401);
    }

    req.user = user;
    res.locals.user = user;
    res.locals.userRole = user.role?.name;
    next();
  } catch (err) {
    if (req.originalUrl.startsWith('/api/')) {
      return next(new AppError('Invalid or expired token', 401));
    }
    req.session.destroy();
    return res.redirect('/auth/login');
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    await authenticate(req, res, next);
  } catch {
    next();
  }
};

module.exports = { authenticate, optionalAuth };
