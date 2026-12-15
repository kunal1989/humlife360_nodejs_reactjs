const pool = require('../config/database');

const DEFAULT_EVENTS = [
  { blood_glucose_event_id: 1, blood_glucose_event: 'Fasting Blood Glucose' },
  { blood_glucose_event_id: 2, blood_glucose_event: 'Post Prandial Blood Glucose' },
  { blood_glucose_event_id: 3, blood_glucose_event: 'Random Blood Glucose' },
  { blood_glucose_event_id: 4, blood_glucose_event: 'HbA1c' },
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
    id: row.customer_blood_glucose_id,
    customerId: row.customer_id,
    bloodGlucoseEventId: row.blood_glucose_event_id,
    bloodGlucoseEvent: row.blood_glucose_event || null,
    bloodGlucoseValue: row.blood_glucose_value,
    eventLocalDatetime: datetime,
    date,
    time,
  };
};

const fetchBloodGlucoseEvents = async () => {
  try {
    const [rows] = await pool.query(
      `SELECT blood_glucose_event_id, blood_glucose_event
       FROM master_blood_glucose_events
       ORDER BY blood_glucose_event ASC`
    );

    if (rows.length > 0) {
      return rows;
    }
  } catch (error) {
    if (error.code !== 'ER_NO_SUCH_TABLE') {
      throw error;
    }
  }

  return DEFAULT_EVENTS;
};

const addBloodGlucoseEntry = async ({
  customerId,  
  bloodGlucoseEventId,
  bloodGlucoseValue,
  eventLocalDatetime,
}) => {
  const [result] = await pool.query(
    `INSERT INTO customer_blood_glucose_data
      (customer_id, blood_glucose_event_id, blood_glucose_value, event_local_datetime, is_active)
     VALUES (?, ?, ?, ?, 1)`,
    [customerId, bloodGlucoseEventId, bloodGlucoseValue, eventLocalDatetime]
  );

  return {
    id: result.insertId,
    customerId,
    bloodGlucoseEventId,
    bloodGlucoseValue,
    eventLocalDatetime,
  };
};

const updateBloodGlucoseEntry = async ({
  customerId,
  entryId,
  bloodGlucoseEventId,
  bloodGlucoseValue,
  eventLocalDatetime,
}) => {
  const [result] = await pool.query(
    `UPDATE customer_blood_glucose_data
     SET blood_glucose_event_id = ?,
         blood_glucose_value = ?,
         event_local_datetime = ?,
         is_updated = 1,
         update_datetime = NOW()
     WHERE customer_blood_glucose_id = ?
       AND customer_id = ?
       AND is_deleted = 0`,
    [bloodGlucoseEventId, bloodGlucoseValue, eventLocalDatetime, entryId, customerId]
  );

  if (result.affectedRows === 0) {
    const error = new Error('Blood glucose entry not found');
    error.status = 404;
    throw error;
  }

  return {
    id: entryId,
    customerId,
    bloodGlucoseEventId,
    bloodGlucoseValue,
    eventLocalDatetime,
  };
};

const getEntriesByDate = async (customerId, date) => {
  const [rows] = await pool.query(
    `SELECT c.customer_blood_glucose_id,
            c.customer_id,
            c.blood_glucose_event_id,
            c.blood_glucose_value,
            c.event_local_datetime,
            e.blood_glucose_event
     FROM customer_blood_glucose_data c
     LEFT JOIN master_blood_glucose_events e
       ON e.blood_glucose_event_id = c.blood_glucose_event_id
     WHERE c.customer_id = ?
       AND DATE(c.event_local_datetime) = ?
       AND c.is_deleted = 0
       AND c.is_active = 1
     ORDER BY c.event_local_datetime ASC`,
    [customerId, date]
  );

  return rows.map(formatEntryRow);
};

const getTrends = async (customerId, fromDate, toDate) => {
  const [rows] = await pool.query(
    `SELECT c.customer_blood_glucose_id,
            c.customer_id,
            c.blood_glucose_event_id,
            c.blood_glucose_value,
            c.event_local_datetime,
            e.blood_glucose_event
     FROM customer_blood_glucose_data c
     LEFT JOIN master_blood_glucose_events e
       ON e.blood_glucose_event_id = c.blood_glucose_event_id
     WHERE c.customer_id = ?
       AND DATE(c.event_local_datetime) BETWEEN ? AND ?
       AND c.is_deleted = 0
       AND c.is_active = 1
     ORDER BY c.event_local_datetime ASC`,
    [customerId, fromDate, toDate]
  );

  return rows.map(formatEntryRow);
};

const getFastingAverage = async (customerId, days) => {
  const [rows] = await pool.query(
    `SELECT AVG(c.blood_glucose_value) AS averageValue,
            COUNT(*) AS readingCount
     FROM customer_blood_glucose_data c
     INNER JOIN master_blood_glucose_events e
       ON e.blood_glucose_event_id = c.blood_glucose_event_id
     WHERE c.customer_id = ?
       AND c.is_deleted = 0
       AND c.is_active = 1
       AND LOWER(e.blood_glucose_event) LIKE '%fasting%'
       AND c.event_local_datetime >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
    [customerId, days]
  );

  const averageValue = rows[0]?.averageValue;
  const readingCount = rows[0]?.readingCount || 0;

  return {
    average: averageValue !== null ? Math.round(averageValue * 10) / 10 : null,
    count: readingCount,
    days,
  };
};

module.exports = {
  fetchBloodGlucoseEvents,
  addBloodGlucoseEntry,
  updateBloodGlucoseEntry,
  getEntriesByDate,
  getTrends,
  getFastingAverage,
  DEFAULT_EVENTS,
};
