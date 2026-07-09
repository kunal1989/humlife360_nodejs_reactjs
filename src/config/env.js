require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'phpmyadmin',
    password: process.env.DB_PASSWORD || 'PhpMyAdmin@2026#Strong',
    database: process.env.DB_NAME || 'Humlife360_react_node',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

if (env.nodeEnv === 'production' && env.jwt.secret === 'dev-secret-change-in-production') {
  throw new Error('JWT_SECRET must be set in production');
}

module.exports = env;
