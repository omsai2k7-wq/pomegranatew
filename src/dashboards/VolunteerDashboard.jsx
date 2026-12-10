import React, { useMemo, useState } from 'react';
import { Award, Bell, ClipboardCheck, HandHeart, ShieldAlert, UserCheck } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { analyticsService, notificationService, requestService } from '../services/index.js';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { formatDateTime } from '../utils/date.js';

export function VolunteerDashboard() {
  const { store, currentUser, userNotifications, unreadCount, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('community');
  const [actionInputs, setActionInputs] = useState({});

  const volunteer = useMemo(
    () => (store.volunteers || []).find((v) => v.id === currentUser?.linkedEntityId) || store.volunteers?.[0],
    [store.volunteers, currentUser]
  );

  const activeRequests = useMemo(
    () =>
      (store.bloodRequests || []).filter(
        (r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
      ),
    [store.bloodRequests]
  );

  const coordinationHistory = useMemo(() => {
    const entries = [];
    (store.bloodRequests || []).forEach((r) => {
      (r.volunteerActions || []).forEach((va, idx) => {
        entries.push({
          key: `${r.id}-${idx}`,
          requestId: r.id,
          bloodGroup: r.bloodGroup,
          city: r.city,
          ...va,
        });
      });
    });
    return entries;
  }, [store.bloodRequests]);

  const navItems = [
    { id: 'community', label: 'Community Requests', icon: HandHeart, badge: activeRequests.length },
    { id: 'history', label: 'Coordination History', icon: ClipboardCheck },
    { id: 'badges', label: 'Badges & Profile', icon: Award },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const handleToggleAvailability = async () => {
    if (!volunteer) return;
    try {
      await analyticsService.toggleVolunteerAvailability(volunteer.id, !volunteer.available);
      addToast(
        !volunteer.available ? 'Volunteer Active' : 'Volunteer Paused',
        'Updated non-medical coordination availability.'
      );
    } catch (err) {
      addToast('Update failed', err.message, 'error');
    }
  };

  const handleLogCoordination = async (reqId) => {
    const text = (actionInputs[reqId] || '').trim();
    if (!text) {
      addToast('Action note required', 'Enter a non-medical coordination note first.', 'warning');
      return;
    }
    try {
      await requestService.addVolunteerAction(reqId, text);
      setActionInputs((p) => ({ ...p, [reqId]: '' }));
      addToast('Coordination Logged', `Added volunteer logistics update to ${reqId}.`);
    } catch (err) {
      addToast('Action failed', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title={`Volunteer Hub · ${volunteer?.name || ''}`}
      subtitle={`${volunteer?.id} · ${volunteer?.area}, ${volunteer?.city} · Non-Medical Logistics`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="alert alert--warning" style={{ marginBottom: '1.25rem' }}>
        <ShieldAlert size={18} className="alert__icon" />
        <div>
          <strong>Non-Medical Coordination Scope:</strong> Volunteers assist with directions,
          reception guidance, awareness outreach, and logistics only. Volunteers{' '}
          <strong>never</strong> make donor eligibility, blood grouping, or compatibility decisions.
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Volunteer Status</div>
            <div className="kpi-card__value" style={{ fontSize: '1.2rem', marginTop: 4 }}>
              {volunteer?.available ? 'Active' : 'Paused'}
            </div>
            <button
              type="button"
              className={`btn btn--sm ${volunteer?.available ? 'btn--secondary' : 'btn--success'}`}
              style={{ marginTop: 8 }}
              onClick={handleToggleAvailability}
            >
              {volunteer?.available ? 'Pause Availability' : 'Go Active'}
            </button>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><UserCheck size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Active Community Requests</div>
            <div className="kpi-card__value">{activeRequests.length}</div>
          </div>
          <div className="kpi-card__icon"><HandHeart size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Coordinations Completed</div>
            <div className="kpi-card__value">{volunteer?.coordinationsCompleted || 0}</div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><ClipboardCheck size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Volunteer Badges</div>
            <div className="kpi-card__value">{volunteer?.badges?.length || 0}</div>
          </div>
          <div className="kpi-card__icon"><Award size={20} /></div>
        </div>
      </div>

      {activeTab === 'community' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activeRequests.map((req) => (
            <div key={req.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                  <BloodGroupBadge bloodGroup={req.bloodGroup} />
                  <UrgencyBadge urgency={req.urgency} />
                  <RequestStatusBadge status={req.status} />
                </div>
                <span className="text-muted" style={{ fontSize: '0.84rem' }}>
                  {req.hospitalName}, {req.city}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.9rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-control"
                  style={{ flex: '1 1 260px' }}
                  placeholder="Log non-medical support (e.g. Guided family at hospital blood bank desk)"
                  aria-label={`Log volunteer coordination note for ${req.id}`}
                  value={actionInputs[req.id] || ''}
                  onChange={(e) => setActionInputs((p) => ({ ...p, [req.id]: e.target.value }))}
                />
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => handleLogCoordination(req.id)}
                >
                  Log Support Action
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="card">
          <h2 className="card__title" style={{ marginBottom: '0.9rem' }}>Coordination Activity Log</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {coordinationHistory.map((item) => (
              <div key={item.key} className="card card--soft" style={{ padding: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong>
                    <span className="mono">{item.requestId}</span> · {item.city} ({item.bloodGroup})
                  </strong>
                  <span className="text-muted" style={{ fontSize: '0.78rem' }}>{formatDateTime(item.at)}</span>
                </div>
                <div style={{ fontSize: '0.88rem', marginTop: 4 }}>{item.action}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'badges' && volunteer && (
        <div className="card">
          <h2 className="card__title">Volunteer Badges &amp; Focus</h2>
          <p><strong>Focus Area:</strong> {volunteer.focusArea}</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {(volunteer.badges || []).map((b) => (
              <span key={b} className="badge badge--fulfilled"><Award size={13} /> {b}</span>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => notificationService.markAllAsRead(currentUser.id)}
              >
                Mark all read
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {userNotifications.map((n) => (
              <div
                key={n.id}
                className={`card card--soft ${!n.read ? 'notif-item--unread' : ''}`}
                style={{ padding: '0.85rem' }}
                onClick={() => !n.read && notificationService.markAsRead(n.id)}
                role="button"
                tabIndex={0}
              >
                <strong>{n.title}</strong>
                <div className="text-muted" style={{ fontSize: '0.85rem' }}>{n.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
