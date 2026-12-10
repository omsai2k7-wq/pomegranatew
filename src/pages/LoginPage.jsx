import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, ROLE_DASHBOARD_PATHS } from '../utils/constants.js';

export function LoginPage() {
  const { login, addToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (loginEmail, loginPass) => {
    setError('');
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPass);
      addToast(`Welcome, ${user.name}`, `Signed into ${user.role.replace('_', ' ')} hub.`);
      const redirectTo = location.state?.from || ROLE_DASHBOARD_PATHS[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    await performLogin(email, password);
  };

  const handleFillRole = (acc) => {
    setSelectedRole(acc.role);
    setEmail(acc.email);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  return (
    <section className="container">
      <div className="auth-page">
        <div className="card">
          <div className="card__header">
            <div>
              <span className="section-kicker">Account Access</span>
              <h1 style={{ fontSize: '1.9rem', margin: 0 }}>Sign in to Pomegranate</h1>
            </div>
          </div>

          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Sign in with your registered email and password, or select a sample role on the right
            to preview that portal immediately.
          </p>

          {error && (
            <div className="alert alert--danger" role="alert" style={{ marginBottom: '1rem' }}>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--block"
              disabled={submitting}
            >
              <LogIn size={16} /> {submitting ? 'Signing In…' : 'Sign In'}
            </button>
          </form>

          <p className="text-muted" style={{ fontSize: '0.86rem', marginTop: '1rem', marginBottom: 0 }}>
            New community member? <Link to="/register">Create a Pomegranate account</Link>
          </p>
        </div>

        {/* Quick Role Access Panel */}
        <div className="card card--soft">
          <div className="card__header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={18} color="#B51F36" />
                <h2 className="card__title">Quick Role Access (6 Portals)</h2>
              </div>
              <p className="card__subtitle">
                Choose any role below to auto-fill sample account credentials and inspect its dashboard.
              </p>
            </div>
          </div>

          <div className="alert alert--info" style={{ marginBottom: '1rem' }}>
            <Shield size={17} className="alert__icon" />
            <div style={{ fontSize: '0.84rem' }}>
              Sample Account Password: <code className="mono" style={{ fontWeight: 700 }}>{DEMO_PASSWORD}</code>
            </div>
          </div>

          <div className="demo-role-grid">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                className={`demo-role-btn ${selectedRole === acc.role ? 'demo-role-btn--active' : ''}`}
                onClick={() => handleFillRole(acc)}
              >
                <strong style={{ fontSize: '0.9rem', color: 'var(--color-primary-dark)' }}>
                  {acc.label}
                </strong>
                <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--color-text)' }}>
                  {acc.email}
                </span>
                <span className="text-muted" style={{ fontSize: '0.73rem' }}>
                  {acc.summary}
                </span>
              </button>
            ))}
          </div>

          {selectedRole && (
            <div style={{ marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn--success btn--block"
                disabled={submitting}
                onClick={() => performLogin(email, password)}
              >
                Open Selected Portal ({selectedRole.replace('_', ' ')})
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
