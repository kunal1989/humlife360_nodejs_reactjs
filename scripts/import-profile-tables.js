require('dotenv').config();
const mysql = require('mysql2/promise');

const SOURCE_DB = 'hl360_newapp';
const TARGET_DB = process.env.DB_NAME;

const PROFILE_TABLES = [
  'customer_details',
  'provider_details',
  'hospital_admin_details',
  'corporate_admin_details',
  'analyst_details',
];

const getConnection = (database) =>
  mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database,
    multipleStatements: true,
  });

const tableExists = async (connection, tableName) => {
  const [rows] = await connection.query('SHOW TABLES LIKE ?', [tableName]);
  return rows.length > 0;
};

const copyTable = async (source, target, tableName) => {
  const existsInTarget = await tableExists(target, tableName);
  if (existsInTarget) {
    console.log(`Skipping ${tableName}: already exists`);
    return;
  }

  const [createRows] = await source.query(`SHOW CREATE TABLE \`${tableName}\``);
  const createSql = createRows[0]['Create Table'];

  await target.query(`DROP TABLE IF EXISTS \`${tableName}\``);
  await target.query(createSql);

  const [rows] = await source.query(`SELECT * FROM \`${tableName}\``);
  if (rows.length === 0) {
    console.log(`Created ${tableName} (empty)`);
    return;
  }

  const columns = Object.keys(rows[0]);
  const placeholders = columns.map(() => '?').join(', ');
  const insertSql = `INSERT INTO \`${tableName}\` (\`${columns.join('`, `')}\`) VALUES (${placeholders})`;

  for (const row of rows) {
    await target.query(insertSql, columns.map((column) => row[column]));
  }

  console.log(`Imported ${tableName}: ${rows.length} rows`);
};

const main = async () => {
  const source = await getConnection(SOURCE_DB);
  const target = await getConnection(TARGET_DB);

  try {
    console.log(`Copying profile tables from ${SOURCE_DB} to ${TARGET_DB}...`);

    for (const tableName of PROFILE_TABLES) {
      const existsInSource = await tableExists(source, tableName);
      if (!existsInSource) {
        console.log(`Skipping ${tableName}: not found in source database`);
        continue;
      }

      await copyTable(source, target, tableName);
    }

    console.log('Profile table import completed.');
  } finally {
    await source.end();
    await target.end();
  }
};

main().catch((error) => {
  console.error('Import failed:', error.message);
  process.exit(1);
});
