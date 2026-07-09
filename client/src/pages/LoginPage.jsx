import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROVIDER_ROLES, USER_TYPES } from '../constants/userTypes';
import { useAuth } from '../context/AuthContext';
import '../styles/Login.css';

const initialForm = {
  email: '',
  password: '',
  userType: 'Customer',
  userRole: 'None',
  rememberMe: true,
};

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isProvider = form.userType === 'Provider';

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      };

      if (name === 'userType' && value !== 'Provider') {
        next.userRole = 'None';
      }

      if (name === 'userType' && value === 'Provider' && prev.userRole === 'None') {
        next.userRole = '';
      }

      return next;
    });

    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (isProvider && !form.userRole) {
      setError('Please select a provider role.');
      return;
    }

    setSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        userType: form.userType,
        userRole: isProvider ? form.userRole : 'None',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-brand">
          <div className="brand-content">
            <span className="brand-badge">HumLife360</span>
            <h1>Your health journey starts here</h1>
            <p>
              Connect with providers, track wellness goals, and manage your care in one place.
            </p>
          </div>
        </section>

        <section className="login-panel">
          <div className="login-card">
            <div className="login-header">
              <h2>Sign in</h2>
              <p>Welcome back. Enter your credentials to continue.</p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="field">
                <span>Password</span>
                <div className="password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <label className="field">
                <span>I am a...</span>
                <select name="userType" value={form.userType} onChange={handleChange} required>
                  {USER_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              {isProvider && (
                <label className="field">
                  <span>Provider role</span>
                  <select
                    name="userRole"
                    value={form.userRole}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Select provider role
                    </option>
                    {PROVIDER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="checkbox-field">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                />
                <span>Remember me on this device</span>
              </label>

              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
