const authService = require('../services/authService');
const env = require('../config/env');
const { sendSuccess, sendError } = require('../utils/response');

const login = async (req, res) => {
  try {
    const { email, password, userType, userRole } = req.body;
    const result = await authService.login({
      email,
      password,
      userType,
      userRole: userRole || 'None',
    });

    if (!result.success) {
      return sendError(res, 401, result.message);
    }

    return sendSuccess(res, 200, result.message, result.data);
  } catch (error) {
    console.error('Login error:', error);

    let message = 'Unable to process login request';
    if (env.nodeEnv === 'development') {
      if (error.code === 'ER_ACCESS_DENIED_ERROR') {
        message = 'Database connection failed. Check DB credentials in .env.';
      } else if (error.code === 'ER_BAD_DB_ERROR') {
        message = 'Database not found. Check DB_NAME in .env.';
      } else if (error.code === 'ER_NO_SUCH_TABLE') {
        message = 'Required database tables are missing. Import the full HumLife360 schema into your database.';
      }
    }

    return sendError(res, 500, message);
  }
};

const me = async (req, res) => {
  try {
    const { loginId, userType, userRole } = req.user;
    const profile = await authService.getProfileByLoginId(loginId, userType, userRole);

    if (!profile) {
      return sendError(res, 404, 'User profile not found');
    }

    return sendSuccess(res, 200, 'Profile fetched successfully', { user: profile });
  } catch (error) {
    console.error('Profile error:', error);
    return sendError(res, 500, 'Unable to fetch profile');
  }
};

const logout = async (_req, res) => {
  return sendSuccess(res, 200, 'Logout successful');
};

module.exports = { login, me, logout };
