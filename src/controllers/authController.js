const authService = require('../services/authService');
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
    return sendError(res, 500, 'Unable to process login request');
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
