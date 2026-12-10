import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, UserPlus, AlertTriangle, Building2, Hospital, Users, HeartHandshake } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { ROLE_DASHBOARD_PATHS } from '../utils/constants.js';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

const PORTAL_CAPABILITIES = [
  {
    icon: HeartHandshake,
    title: 'Voluntary Donors',
    desc: 'Manage availability, respond to matching requests with consent, log donations, and access your Digital Donor ID.',
  },
  {
    icon: AlertTriangle,
    title: 'Patients & Families',
    desc: 'Submit Emergency SOS requests, track multi-donor commitments in real time, and reach backup centres.',
  },
  {
    icon: Building2,
    title: 'Blood Banks',
    desc: 'Publish component availability updates and respond to urgent hospital backup escalations.',
  },
  {
    icon: Hospital,
    title: 'Hospital Coordinators',
    desc: 'Run donor matching for ward requests, view consented donor contacts, and advance fulfilment stages.',
  },
  {
    icon: Users,
    title: 'Community Volunteers',
    desc: 'Coordinate non-medical logistics, reception navigation, and regional awareness campaigns.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected Privacy',
    desc: 'Salted credential hashing, consent-gated contact sharing, and role-scoped access across every hub.',
  },
];

export function LoginPage() {
  const { login, addToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
            Sign in with your registered email and password to access your Pomegranate portal.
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
                placeholder="you@domain.com"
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
            New community member or partner centre?{' '}
            <Link to="/register">Create a Pomegranate account</Link>
          </p>
        </div>

        <div className="card card--soft">
          <div className="card__header">
            <div>
              <span className="section-kicker">Dedicated Coordination Hubs</span>
              <h2 className="card__title">Role-Based Pomegranate Access</h2>
              <p className="card__subtitle">
                Your registered account routes automatically to your role’s coordination portal.
              </p>
            </div>
            <PomegranatePhoto variant="spot" alt="" />
          </div>

          <div className="portal-info-grid">
            {PORTAL_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="portal-info-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-primary-dark)' }}>
                    <Icon size={15} />
                    <strong style={{ fontSize: '0.88rem' }}>{item.title}</strong>
                  </div>
                  <span className="text-muted" style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
                    {item.desc}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.15rem' }}>
            <Link to="/register" className="btn btn--primary btn--sm">
              <UserPlus size={15} /> Register New Account
            </Link>
            <Link to="/emergency-assistance" className="btn btn--secondary btn--sm">
              View Emergency Board
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
