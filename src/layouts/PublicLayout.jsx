import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, PhoneCall, LogOut, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { NotificationBell } from '../components/NotificationBell.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { MEDICAL_DISCLAIMER, ROLE_DASHBOARD_PATHS, ROLE_LABELS } from '../utils/constants.js';

const HEADER_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/find-donors', label: 'Find Donors' },
  { to: '/emergency-assistance', label: 'Emergency SOS' },
  { to: '/rare-network', label: 'Rare Network' },
  { to: '/blood-banks', label: 'Blood Banks' },
  { to: '/awareness', label: 'Awareness' },
  { to: '/how-it-works', label: 'How It Works' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout, addToast } = useStore();
  const navigate = useNavigate();

  const dashboardPath = currentUser ? ROLE_DASHBOARD_PATHS[currentUser.role] : '/login';

  const handleLogout = async () => {
    await logout();
    addToast('Signed out', 'Your Pomegranate session has ended.');
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <div className="emergency-banner">
        <div className="container emergency-banner__inner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <PhoneCall size={13} />
            <strong>Life-threatening emergency?</strong> Call <strong>112</strong> or go to the nearest hospital immediately.
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to="/emergency-assistance">Open Emergency SOS &amp; Board</Link>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" aria-label="Pomegranate Home" onClick={() => setMobileOpen(false)}>
            <BrandLogo size={44} photoMark />
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {HEADER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {currentUser ? (
              <>
                <NotificationBell />
                <Link to={dashboardPath} className="btn btn--primary btn--sm">
                  <LayoutDashboard size={15} />
                  <span className="hide-xs">{ROLE_LABELS[currentUser.role]?.split(' ')[0]} Hub</span>
                </Link>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={handleLogout}
                  aria-label="Sign out"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--secondary btn--sm nav-auth-desktop">
                  Login
                </Link>
                <Link to="/register" className="btn btn--primary btn--sm nav-auth-desktop">
                  Register
                </Link>
              </>
            )}
            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav
          className={`mobile-drawer ${mobileOpen ? 'mobile-drawer--open' : ''}`}
          aria-label="Mobile navigation"
        >
          {[
            ...HEADER_NAV,
            { to: '/blood-groups', label: 'Blood Groups' },
            { to: '/hospitals', label: 'Hospitals Directory' },
            { to: '/about', label: 'About Pomegranate' },
            { to: '/faqs', label: 'FAQs' },
            { to: '/contact', label: 'Contact Us' },
            ...(currentUser
              ? []
              : [
                  { to: '/login', label: 'Sign In' },
                  { to: '/register', label: 'Register Account' },
                ]),
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main id="main-content" style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <BrandLogo light size={60} photoMark />
              <p style={{ margin: '1rem 0 0', fontSize: '0.88rem', color: '#D7CED0', maxWidth: '30ch' }}>
                Connecting Donors. Saving Lives. Community-powered donor discovery and emergency
                assistance coordination built with transparency and medical safety first.
              </p>
            </div>

            <div>
              <h4 className="footer-heading">Platform</h4>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">About Pomegranate</Link></li>
                <li><Link to="/how-it-works">How It Works</Link></li>
                <li><Link to="/find-donors">Find Blood Donors</Link></li>
                <li><Link to="/emergency-assistance">Emergency Assistance</Link></li>
                <li><Link to="/rare-network">Rare Blood Network (hh)</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Directories &amp; Care</h4>
              <ul className="footer-links">
                <li><Link to="/blood-groups">Blood Groups Info</Link></li>
                <li><Link to="/blood-banks">Blood Banks Directory</Link></li>
                <li><Link to="/hospitals">Hospitals Directory</Link></li>
                <li><Link to="/awareness">Awareness Centre</Link></li>
                <li><Link to="/faqs">FAQs</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Accounts &amp; Policies</h4>
              <ul className="footer-links">
                <li><Link to="/login">Sign In</Link></li>
                <li><Link to="/register">Register Account</Link></li>
                <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                <li><Link to="/terms">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
          </div>

          <div className="footer-disclaimer" role="note">
            <strong>Medical &amp; Coordination Disclaimer:</strong> {MEDICAL_DISCLAIMER}
          </div>

          <div className="footer-bottom">
            <span>Every Drop Carries Hope. · Connecting Donors. Saving Lives.</span>
            <span>Verify live blood component availability directly with licensed blood centres.</span>
            <span className="footer-bottom__copyright">
              &copy; 2026 Pomegranate. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
