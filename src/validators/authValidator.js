const { body } = require('express-validator');

const USER_TYPES = [
  'Customer',
  'Provider',
  'Hospital Administrator',
  'Corporate Administrator',
  'Research & Decision Analyst',
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('A valid email address is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('userType')
    .trim()
    .notEmpty()
    .withMessage('User type is required')
    .isIn(USER_TYPES)
    .withMessage(`User type must be one of: ${USER_TYPES.join(', ')}`),
  body('userRole')
    .optional({ values: 'null' })
    .trim()
    .default('None'),
];

module.exports = { loginValidation };
