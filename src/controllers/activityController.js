const activityService = require('../services/activityService');
const { sendSuccess, sendError } = require('../utils/response');

const getActivities = async (_req, res) => {
  try {
    const activities = await activityService.fetchMasterActivities();
    return sendSuccess(res, 200, 'Activities fetched successfully', { activities });
  } catch (error) {
    console.error('Fetch activities error:', error);
    return sendError(res, 500, 'Unable to fetch activities');
  }
};

const getEntriesByDate = async (req, res) => {
  try {
    const { date } = req.query;
    const customerId = req.user.userId;
    const entries = await activityService.getEntriesByDate(customerId, date);
    return sendSuccess(res, 200, 'Activity entries fetched successfully', { entries });
  } catch (error) {
    console.error('Fetch activity entries error:', error);
    return sendError(res, 500, 'Unable to fetch activity entries');
  }
};

const addEntry = async (req, res) => {
   try {
     const { activityId, duration_mins, date, time } = req.body;
     const customerId = req.user.userId;
     const eventLocalDatetime = buildEventLocalDatetime(date, time);

     const entry = await activityService.addActivityEntry({
       customerId,
       activityId,
       duration_mins,
       eventLocalDatetime
     });

     return sendSuccess(res, 201, 'Activity entry added successfully', { entry });
   } catch (error) {
     console.error('Add activity error:', error);
     return sendError(res, 500, 'Unable to add add activity entry');
   }
};

module.exports = {
  addEntry,
  getActivities,
  getEntriesByDate,
};
