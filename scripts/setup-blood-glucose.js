require('dotenv').config();
const pool = require('../src/config/database');

const DEFAULT_EVENTS = [
  { id: 1, name: 'Fasting Blood Glucose' },
  { id: 2, name: 'Post Prandial Blood Glucose' },
  { id: 3, name: 'Random Blood Glucose' },
  { id: 4, name: 'HbA1c' },
];

const setupBloodGlucoseTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS master_blood_glucose_events (
      blood_glucose_event_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      seq_num INT DEFAULT NULL,
      blood_glucose_event VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_blood_glucose_data (
      customer_blood_glucose_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      customer_id INT DEFAULT NULL,
      blood_glucose_event_id INT DEFAULT NULL,
      blood_glucose_value FLOAT DEFAULT NULL,
      event_local_datetime DATETIME DEFAULT NULL,
      previous_record_id INT DEFAULT NULL,
      is_active TINYINT(1) DEFAULT 1,
      create_datetime DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_updated TINYINT(1) DEFAULT 0,
      update_datetime DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
      is_deleted TINYINT(1) DEFAULT 0,
      delete_datetime DATETIME DEFAULT NULL,
      record_local_timezone VARCHAR(150) DEFAULT NULL,
      record_location VARCHAR(150) DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [existing] = await pool.query(
    'SELECT COUNT(*) AS count FROM master_blood_glucose_events'
  );

  if (existing[0].count === 0) {
    for (const event of DEFAULT_EVENTS) {
      await pool.query(
        `INSERT INTO master_blood_glucose_events
          (blood_glucose_event_id, seq_num, blood_glucose_event)
         VALUES (?, ?, ?)`,
        [event.id, event.id, event.name]
      );
    }
  }

  const [events] = await pool.query(
    'SELECT blood_glucose_event_id, blood_glucose_event FROM master_blood_glucose_events ORDER BY blood_glucose_event_id'
  );

  return events;
};

setupBloodGlucoseTables()
  .then((events) => {
    console.log('Blood glucose tables ready.');
    console.log(`Loaded ${events.length} event types.`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Setup failed:', error.message);
    process.exit(1);
  });
