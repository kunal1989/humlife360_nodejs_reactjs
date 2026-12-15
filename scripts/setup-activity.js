require('dotenv').config();
const pool = require('../src/config/database');

const DEFAULT_ACTIVITIES = [
  'Running',
  'Walking',
  'Cycling',
  'Swimming',
  'Yoga',
  'Gym Workout',
  'Dancing',
  'Hiking',
  'Stretching',
  'Rowing',
];

const setupActivityTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS master_activities (
      activity_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      activity_name VARCHAR(100) NOT NULL,
      is_active TINYINT(1) DEFAULT 1
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_activity_data (
      customer_activity_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      customer_id INT DEFAULT NULL,
      activity_category_met_id INT DEFAULT NULL,
      new_activity_id INT DEFAULT NULL,
      durations_mins INT DEFAULT NULL,
      calorie_value FLOAT DEFAULT NULL,
      event_local_datetime DATETIME DEFAULT NULL,
      is_active TINYINT(1) DEFAULT 1,
      create_datetime DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [existing] = await pool.query('SELECT COUNT(*) AS count FROM master_activities');

  if (existing[0].count === 0) {
    for (const name of DEFAULT_ACTIVITIES) {
      await pool.query(
        'INSERT INTO master_activities (activity_name, is_active) VALUES (?, 1)',
        [name]
      );
    }
  }

  const [activities] = await pool.query(
    'SELECT activity_id, activity_name FROM master_activities WHERE is_active = 1 ORDER BY activity_name ASC'
  );

  return activities;
};

setupActivityTables()
  .then((activities) => {
    console.log('Activity tables ready.');
    console.log(`Loaded ${activities.length} activities.`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Setup failed:', error.message);
    process.exit(1);
  });
