require('dotenv').config();

module.exports = {
  app: {
    name: process.env.APP_NAME || 'Online Quiz System',
    url: process.env.APP_URL || 'http://localhost:3000',
    port: parseInt(process.env.PORT, 10) || 3000,
    env: process.env.NODE_ENV || 'development',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-jwt-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  session: {
    secret: process.env.SESSION_SECRET || 'default-session-secret',
    timeout: parseInt(process.env.SESSION_TIMEOUT, 10) || 3600000,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || 'noreply@onlinequiz.com',
  },
  security: {
    maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5,
    lockoutDuration: parseInt(process.env.LOCKOUT_DURATION, 10) || 900000,
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
    captchaEnabled: process.env.CAPTCHA_ENABLED === 'true',
  },
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760,
    path: process.env.UPLOAD_PATH || './uploads',
  },
  roles: {
    SUPER_ADMIN: 'super_admin',
    INSTITUTE_ADMIN: 'institute_admin',
    TEACHER: 'teacher',
    STUDENT: 'student',
  },
  questionTypes: [
    'mcq',
    'multiple_select',
    'true_false',
    'fill_blank',
    'match_following',
    'descriptive',
    'coding',
    'numerical',
  ],
  difficultyLevels: ['easy', 'medium', 'hard'],
  grades: {
    A: { min: 90, max: 100 },
    B: { min: 80, max: 89 },
    C: { min: 70, max: 79 },
    D: { min: 60, max: 69 },
    F: { min: 0, max: 59 },
  },
};
