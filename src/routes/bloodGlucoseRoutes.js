const express = require('express');
const bloodGlucoseController = require('../controllers/bloodGlucoseController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  addBloodGlucoseValidation,
  updateBloodGlucoseValidation,
  entriesByDateValidation,
  trendsValidation,
  fastingAverageValidation,
} = require('../validators/bloodGlucoseValidator');

const router = express.Router();

router.get('/events', authenticate, bloodGlucoseController.getEvents);
router.get(
  '/entries',
  authenticate,
  entriesByDateValidation,
  validate,
  bloodGlucoseController.getEntriesByDate
);
router.get(
  '/trends',
  authenticate,
  trendsValidation,
  validate,
  bloodGlucoseController.getTrends
);
router.get(
  '/stats/average',
  authenticate,
  fastingAverageValidation,
  validate,
  bloodGlucoseController.getFastingAverage
);
router.post('/', authenticate, addBloodGlucoseValidation, validate, bloodGlucoseController.addEntry);
router.put(
  '/:id',
  authenticate,
  updateBloodGlucoseValidation,
  validate,
  bloodGlucoseController.updateEntry
);

module.exports = router;
