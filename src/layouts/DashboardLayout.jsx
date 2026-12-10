import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home, Search, AlertTriangle } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';
import { NotificationBell } from '../components/NotificationBell.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { ROLE_LABELS } from '../utils/constants.js';

export function DashboardLayout({
  title,
  subtitle = '',
  navItems = [],
  activeTab,
  onSelectTab,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, adapterMode, logout, addToast } = useStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    addToast('Signed out', 'Returned to Pomegranate public portal.');
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'sidebar-overlay--open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'dashboard-sidebar--open' : ''}`}>
        <div className="dashboard-sidebar__brand">
          <Link to="/" aria-label="Pomegranate Home">
            <BrandLogo showTagline={false} size={32} />
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ width: 36, height: 36 }}
            aria-label="Close navigation drawer"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="dashboard-sidebar__role">
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            {ROLE_LABELS[currentUser?.role] || 'Portal'}
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 2 }}>
            {currentUser?.name}
          </div>
          <div className="mono" style={{ fontSize: '0.75rem', opacity: 0.85 }}>
            {currentUser?.linkedEntityId} · {currentUser?.city}
          </div>
        </div>

        <nav className="dashboard-nav" aria-label="Dashboard sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`dashboard-nav__item ${isActive ? 'dashboard-nav__item--active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                {Icon && <Icon size={17} />}
                <span style={{ flex: 1 }}>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className="badge"
                    style={{
                      background: isActive ? '#FFF9F5' : 'var(--color-blush)',
                      color: '#78172B',
                      padding: '0.1rem 0.45rem',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="dashboard-sidebar__footer">
          <Link to="/find-donors" className="btn btn--secondary btn--sm btn--block">
            <Search size={14} /> Find Donors
          </Link>
          <Link to="/emergency-assistance" className="btn btn--secondary btn--sm btn--block">
            <AlertTriangle size={14} /> Emergency SOS
          </Link>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <Link to="/" className="btn btn--ghost btn--sm" style={{ flex: 1 }}>
              <Home size={14} /> Home
            </Link>
            <button type="button" className="btn btn--ghost btn--sm" style={{ flex: 1 }} onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open dashboard navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: '1.25rem', margin: 0 }}>{title}</h1>
              {subtitle && (
                <p className="text-muted" style={{ margin: 0, fontSize: '0.82rem' }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
            {adapterMode === 'firebase' && (
              <span className="badge badge--fulfilled">Cloud Sync</span>
            )}
            <NotificationBell />
          </div>
        </header>

        <main className="dashboard-content">
          <div className="dashboard-welcome">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, color: 'var(--color-primary)' }}>
                {ROLE_LABELS[currentUser?.role] || 'Coordination Portal'}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text)' }}>
                Welcome back, {currentUser?.name}
              </div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                {currentUser?.city ? `Active hub · ${currentUser.city}` : 'Every Drop Carries Hope.'}
              </div>
            </div>
            <PomegranatePhoto variant="spot" alt="" />
          </div>
          {children}
          <div style={{ marginTop: '2.5rem' }}>
            <MedicalDisclaimer compact />
          </div>
        </main>
      </div>
    </div>
  );
}
