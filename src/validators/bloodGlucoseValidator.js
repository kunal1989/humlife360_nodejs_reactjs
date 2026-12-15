const { body, param, query } = require('express-validator');

const glucoseBodyRules = [
  body('bloodGlucoseEventId')
    .notEmpty()
    .withMessage('Blood glucose event is required')
    .isInt({ min: 1 })
    .withMessage('Blood glucose event must be valid'),
  body('bloodGlucoseValue')
    .notEmpty()
    .withMessage('Blood glucose value is required')
    .isFloat({ min: 1, max: 1000 })
    .withMessage('Blood glucose value must be between 1 and 1000'),
  body('date')
    .trim()
    .notEmpty()
    .withMessage('Date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be valid'),
  body('time')
    .trim()
    .notEmpty()
    .withMessage('Time is required')
    .matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
    .withMessage('Time must be valid'),
  body('notes').optional({ values: 'null' }).trim(),
];

const addBloodGlucoseValidation = glucoseBodyRules;

const updateBloodGlucoseValidation = [
  param('id').isInt({ min: 1 }).withMessage('Entry id must be valid'),
  ...glucoseBodyRules,
];

const entriesByDateValidation = [
  query('date')
    .trim()
    .notEmpty()
    .withMessage('Date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be valid'),
];

const trendsValidation = [
  query('from')
    .trim()
    .notEmpty()
    .withMessage('From date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('From date must be valid'),
  query('to')
    .trim()
    .notEmpty()
    .withMessage('To date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('To date must be valid'),
];

const fastingAverageValidation = [
  query('days')
    .notEmpty()
    .withMessage('Days is required')
    .isIn(['7', '15', '30'])
    .withMessage('Days must be 7, 15, or 30'),
];

module.exports = {
  addBloodGlucoseValidation,
  updateBloodGlucoseValidation,
  entriesByDateValidation,
  trendsValidation,
  fastingAverageValidation,
};
