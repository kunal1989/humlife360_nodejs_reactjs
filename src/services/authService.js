const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const env = require('../config/env');

const USER_TYPE_TABLES = {
  Customer: {
    table: 'customer_details',
    idColumn: 'customer_id',
    loginIdColumn: 'login_id',
  },
  Provider: {
    table: 'provider_details',
    idColumn: 'provider_id',
    loginIdColumn: 'login_id',
  },
  'Hospital Administrator': {
    table: 'hospital_admin_details',
    idColumn: 'hospital_admin_id',
    loginIdColumn: 'login_id',
  },
  'Corporate Administrator': {
    table: 'corporate_admin_details',
    idColumn: 'corporate_admin_id',
    loginIdColumn: 'login_id',
  },
  'Research & Decision Analyst': {
    table: 'analyst_details',
    idColumn: 'analyst_id',
    loginIdColumn: 'login_id',
  },
};

const verifyPassword = async (plainPassword, storedPassword) => {
  if (!storedPassword) {
    return false;
  }
  if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
    return bcrypt.compare(plainPassword, storedPassword);
  }
  return plainPassword === storedPassword;
};

const fetchUserTypeId = async (userType, userRole = 'None') => {
  const [rows] = await pool.query(
    `SELECT t.user_type_id
     FROM master_user_types t
     JOIN master_user_roles r ON t.user_role_id = r.user_role_id
     WHERE t.user_type = ? AND r.user_role = ?
     LIMIT 1`,
    [userType, userRole]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0].user_type_id;
};

const fetchUserProfile = async (loginId, userType) => {
  const mapping = USER_TYPE_TABLES[userType];
  if (!mapping) {
    return null;
  }

  const [rows] = await pool.query(
    `SELECT *
     FROM \`${mapping.table}\`
     WHERE \`${mapping.loginIdColumn}\` = ?
     LIMIT 1`,
    [loginId]
  );

  if (rows.length === 0) {
    return null;
  }

  const profile = rows[0];
  return {
    userId: profile[mapping.idColumn],
    firstName: profile.first_name,
    lastName: profile.last_name,
    photo: profile.photo,
    gender: profile.gender,
  };
};

const logActivity = async (loginId, action) => {
  try {
    await pool.query(
      `INSERT INTO user_activity_logs (user_id, user_activity_event, log_datetime)
       VALUES (?, ?, NOW())`,
      [loginId, action]
    );
  } catch (error) {
    console.error('Failed to log activity:', error.message);
  }
};

const buildTokenPayload = (loginRecord, profile, userType, userRole) => ({
  loginId: loginRecord.login_id,
  userId: profile.userId,
  email: loginRecord.email,
  userType,
  userRole,
});

const signToken = (payload) =>
  jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

const login = async ({ email, password, userType, userRole = 'None' }) => {
  const userTypeId = await fetchUserTypeId(userType, userRole);
  if (!userTypeId) {
    return { success: false, message: 'Invalid user type or role' };
  }

  const [rows] = await pool.query(
    `SELECT login_id, email, password, is_verified, is_active
     FROM user_login
     WHERE email = ? AND user_type_id = ?
     LIMIT 1`,
    [email, userTypeId]
  );

  if (rows.length === 0) {
    return { success: false, message: 'Invalid email address or password' };
  }

  const loginRecord = rows[0];
  const passwordValid = await verifyPassword(password, loginRecord.password);

  if (!passwordValid) {
    return { success: false, message: 'Invalid email address or password' };
  }

  if (loginRecord.is_verified === 0) {
    return {
      success: false,
      message: 'Email ID is not verified. Please verify your email before logging in.',
    };
  }

  if (loginRecord.is_active === 0) {
    return {
      success: false,
      message: 'Your account is inactive. Contact admin or try again later.',
    };
  }

  const profile = await fetchUserProfile(loginRecord.login_id, userType);
  if (!profile) {
    return { success: false, message: 'User profile not found' };
  }

  await logActivity(loginRecord.login_id, 'LOGIN');

  const tokenPayload = buildTokenPayload(loginRecord, profile, userType, userRole);
  const token = signToken(tokenPayload);

  return {
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        loginId: loginRecord.login_id,
        userId: profile.userId,
        email: loginRecord.email,
        userType,
        userRole,
        firstName: profile.firstName,
        lastName: profile.lastName,
        fullName: `${profile.firstName} ${profile.lastName}`.trim(),
        photo: profile.photo,
        gender: profile.gender,
      },
    },
  };
};

const getProfileByLoginId = async (loginId, userType, userRole) => {
  const [rows] = await pool.query(
    `SELECT login_id, email, is_verified, is_active
     FROM user_login
     WHERE login_id = ?
     LIMIT 1`,
    [loginId]
  );

  if (rows.length === 0) {
    return null;
  }

  const loginRecord = rows[0];
  const profile = await fetchUserProfile(loginId, userType);

  if (!profile) {
    return null;
  }

  return {
    loginId: loginRecord.login_id,
    userId: profile.userId,
    email: loginRecord.email,
    userType,
    userRole,
    firstName: profile.firstName,
    lastName: profile.lastName,
    fullName: `${profile.firstName} ${profile.lastName}`.trim(),
    photo: profile.photo,
    gender: profile.gender,
    isVerified: loginRecord.is_verified === 1,
    isActive: loginRecord.is_active === 1,
  };
};

module.exports = {
  login,
  getProfileByLoginId,
  signToken,
};
