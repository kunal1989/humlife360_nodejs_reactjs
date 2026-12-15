const bloodGlucoseService = require('../services/bloodGlucoseService');
const { sendSuccess, sendError } = require('../utils/response');
const { buildEventLocalDatetime } = require('../utils/eventLocalDatetime');

const getEvents = async (_req, res) => {
  try {
    const events = await bloodGlucoseService.fetchBloodGlucoseEvents();
    return sendSuccess(res, 200, 'Blood glucose events fetched successfully', { events });
  } catch (error) {
    console.error('Fetch blood glucose events error:', error);
    return sendError(res, 500, 'Unable to fetch blood glucose events');
  }
};

const getEntriesByDate = async (req, res) => {
  try {
    const { date } = req.query;
    const customerId = req.user.userId;
    const entries = await bloodGlucoseService.getEntriesByDate(customerId, date);
    return sendSuccess(res, 200, 'Blood glucose entries fetched successfully', { entries });
  } catch (error) {
    console.error('Fetch blood glucose entries error:', error);
    return sendError(res, 500, 'Unable to fetch blood glucose entries');
  }
};

const getTrends = async (req, res) => {
  try {
    const { from, to } = req.query;
    const customerId = req.user.userId;
    const entries = await bloodGlucoseService.getTrends(customerId, from, to);
    return sendSuccess(res, 200, 'Blood glucose trends fetched successfully', { entries });
  } catch (error) {
    console.error('Fetch blood glucose trends error:', error);
    return sendError(res, 500, 'Unable to fetch blood glucose trends');
  }
};

const getFastingAverage = async (req, res) => {
  try {
    const days = Number(req.query.days);
    const customerId = req.user.userId;
    const stats = await bloodGlucoseService.getFastingAverage(customerId, days);
    return sendSuccess(res, 200, 'Fasting blood glucose average fetched successfully', { stats });
  } catch (error) {
    console.error('Fetch fasting average error:', error);
    return sendError(res, 500, 'Unable to fetch fasting blood glucose average');
  }
};

const addEntry = async (req, res) => {
  try {
    const { bloodGlucoseEventId, bloodGlucoseValue, date, time } = req.body;
    const customerId = req.user.userId;
    const eventLocalDatetime = buildEventLocalDatetime(date, time);

    const entry = await bloodGlucoseService.addBloodGlucoseEntry({
      customerId,
      bloodGlucoseEventId,
      bloodGlucoseValue,
      eventLocalDatetime,
    });

    return sendSuccess(res, 201, 'Blood glucose entry added successfully', { entry });
  } catch (error) {
    console.error('Add blood glucose error:', error);
    return sendError(res, 500, 'Unable to add blood glucose entry');
  }
};

const updateEntry = async (req, res) => {
  try {
    const entryId = Number(req.params.id);
    const { bloodGlucoseEventId, bloodGlucoseValue, date, time } = req.body;
    const customerId = req.user.userId;
    const eventLocalDatetime = buildEventLocalDatetime(date, time);

    const entry = await bloodGlucoseService.updateBloodGlucoseEntry({
      customerId,
      entryId,
      bloodGlucoseEventId,
      bloodGlucoseValue,
      eventLocalDatetime,
    });

    return sendSuccess(res, 200, 'Blood glucose entry updated successfully', { entry });
  } catch (error) {
    console.error('Update blood glucose error:', error);
    if (error.status === 404) {
      return sendError(res, 404, error.message);
    }
    return sendError(res, 500, 'Unable to update blood glucose entry');
  }
};

module.exports = {
  getEvents,
  getEntriesByDate,
  getTrends,
  getFastingAverage,
  addEntry,
  updateEntry,
};
