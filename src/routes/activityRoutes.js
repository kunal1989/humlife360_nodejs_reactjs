const express = require('express');
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { entriesByDateValidation } = require('../validators/bloodGlucoseValidator');

const router = express.Router();

router.get('/activities', authenticate, activityController.getActivities);
router.get(
  '/entries',
  authenticate,
  entriesByDateValidation,
  validate,
  activityController.getEntriesByDate
);

module.exports = router;
