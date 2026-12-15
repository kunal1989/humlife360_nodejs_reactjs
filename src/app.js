const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const bloodGlucoseRoutes = require('./routes/bloodGlucoseRoutes');
const activityRoutes = require('./routes/activityRoutes');
const { sendError } = require('./utils/response');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'HumLife360 API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/blood-glucose', bloodGlucoseRoutes);
app.use('/api/activity', activityRoutes);

app.use((_req, res) => {
  sendError(res, 404, 'Route not found');
});

app.use((err, _req, res, _next) => {
  console.error(err);
  sendError(res, err.status || 500, err.message || 'Internal server error');
});

module.exports = app;
