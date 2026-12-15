require('dotenv').config();


const env = {
  nodeEnv: process.env.NODE_ENV,
  port: Number(process.env.PORT),
  db: {
host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),

    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
  corsOrigin: process.env.CORS_ORIGIN,
};

if (env.nodeEnv === 'production' && env.jwt.secret === 'dev-secret-change-in-production') {
  throw new Error('JWT_SECRET must be set to a secure value in production');
}

module.exports = env;
