const pool = require('../config/database');

const DEFAULT_ACTIVITIES = [
  { activity_id: 1, activity_name: 'Running' },
  { activity_id: 2, activity_name: 'Walking' },
  { activity_id: 3, activity_name: 'Cycling' },
  { activity_id: 4, activity_name: 'Swimming' },
  { activity_id: 5, activity_name: 'Yoga' },
  { activity_id: 6, activity_name: 'Gym Workout' },
  { activity_id: 7, activity_name: 'Dancing' },
  { activity_id: 8, activity_name: 'Hiking' },
];

const formatEntryRow = (row) => {
  const datetime = row.event_local_datetime;
  let date = null;
  let time = null;

  if (datetime) {
    const raw =
      typeof datetime === 'string'
        ? datetime
        : datetime.toISOString().slice(0, 19).replace('T', ' ');
    const [datePart, timePart] = raw.split(' ');
    date = datePart || null;
    time = timePart ? timePart.slice(0, 5) : null;
  }

  return {
    id: row.customer_activity_id,
    customerId: row.customer_id,
    activityId: row.new_activity_id,
    durationsMins: row.durations_mins,
    calorieValue: row.calorie_value ?? null,
    date,
    time,
    eventLocalDatetime: datetime,
  };
};

const fetchMasterActivities = async () => {
  try {
    const [rows] = await pool.query(
      `SELECT activity_id, activity_name
       FROM master_activities
       WHERE is_active = 1
       ORDER BY activity_name ASC`
    );

    if (rows.length > 0) {
      return rows;
    }
  } catch (error) {
    if (error.code !== 'ER_NO_SUCH_TABLE') {
      throw error;
    }
  }

  return DEFAULT_ACTIVITIES;
};

const getEntriesByDate = async (customerId, date) => {
  const [rows] = await pool.query(
    `SELECT customer_activity_id,
            customer_id,
            new_activity_id,
            durations_mins,
            calorie_value,
            event_local_datetime
     FROM customer_activity_data
     WHERE is_active = 1
       AND customer_id = ?
       AND DATE(event_local_datetime) = ?
     ORDER BY event_local_datetime ASC`,
    [customerId, date]
  );

  return rows.map(formatEntryRow);
};

const addActivityEntry = async ({
  customerId,
  activityId,
  duration_mins,
  eventLocalDatetime
}) => {
   const [result] = await pool.query(
     `INSERT INTO customer_activity_data
       (customer_id, activity_id, duration_mins, eventLocalDatetime, is_active)
      VALUES (?, ?, ?, ?, 1)`,
      [customerId, activityId, duration_mins, eventLocalDatetime]
   );

   return {
    id: result.insertId,
    customerId,
    activityId,
    duration_mins,
    eventLocalDatetime
   }
};

module.exports = {
  fetchMasterActivities,
  getEntriesByDate,
  addActivityEntry,
  DEFAULT_ACTIVITIES,
};
