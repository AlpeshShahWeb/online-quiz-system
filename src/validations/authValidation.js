const { body } = require('express-validator');

const loginValidation = [
  body('identifier').trim().notEmpty().withMessage('Email or username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const registerValidation = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];

const examValidation = [
  body('title').trim().notEmpty().withMessage('Exam title is required'),
  body('subjectId').notEmpty().withMessage('Subject is required'),
  body('durationMinutes').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  // passingMarks is optional; if provided, ensure non-negative
  body('passingMarks').optional().isFloat({ min: 0 }).withMessage('Passing marks must be non-negative'),
];

const questionValidation = [
  body('questionText').trim().notEmpty().withMessage('Question text is required'),
  body('questionType').isIn(['mcq', 'multiple_select', 'true_false', 'fill_blank', 'match_following', 'descriptive', 'coding', 'numerical']).withMessage('Invalid question type'),
  body('marks').isFloat({ min: 0 }).withMessage('Marks must be non-negative'),
];

module.exports = {
  loginValidation,
  registerValidation,
  changePasswordValidation,
  examValidation,
  questionValidation,
};
