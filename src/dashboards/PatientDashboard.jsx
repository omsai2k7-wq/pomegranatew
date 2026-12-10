import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  PlusCircle,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { notificationService, requestService } from '../services/index.js';
import { EmergencySosForm } from '../components/EmergencySosForm.jsx';
import { SmartMatchingPanel } from '../components/SmartMatchingPanel.jsx';
import { BackupAssistancePanel } from '../components/BackupAssistancePanel.jsx';
import { MultiDonorProgress } from '../components/MultiDonorProgress.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { formatDateTime } from '../utils/date.js';

export function PatientDashboard() {
  const { store, currentUser, userNotifications, unreadCount, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('requests');
  const [selectedReqId, setSelectedReqId] = useState(null);
  const [cancelTargetId, setCancelTargetId] = useState(null);

  const myRequests = useMemo(
    () =>
      (store.bloodRequests || []).filter(
        (r) => r.patientId === currentUser?.linkedEntityId
      ),
    [store.bloodRequests, currentUser]
  );

  const activeRequest =
    myRequests.find((r) => r.id === selectedReqId) || myRequests[0] || null;

  const donorMap = useMemo(
    () => new Map((store.donors || []).map((d) => [d.id, d])),
    [store.donors]
  );

  const navItems = [
    { id: 'requests', label: 'My Requests & Tracking', icon: Activity, badge: myRequests.length },
    { id: 'create', label: 'Create / SOS Request', icon: PlusCircle },
    { id: 'matches', label: 'Smart Donor Matching', icon: Search },
    { id: 'directory', label: 'Blood Banks & Hospitals', icon: Building2 },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    try {
      await requestService.cancelRequest(cancelTargetId, 'Cancelled by requester in Patient Hub');
      addToast('Request Cancelled', `${cancelTargetId} was marked Cancelled.`);
    } catch (err) {
      addToast('Cancellation failed', err.message, 'error');
    } finally {
      setCancelTargetId(null);
    }
  };

  return (
    <DashboardLayout
      title={`Patient / Requester Hub · ${currentUser?.name}`}
      subtitle={`${currentUser?.linkedEntityId} · Track requests, donor responses & backup support`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">My Total Requests</div>
            <div className="kpi-card__value">{myRequests.length}</div>
          </div>
          <div className="kpi-card__icon"><Activity size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Active Requests</div>
            <div className="kpi-card__value">
              {myRequests.filter((r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)).length}
            </div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><Search size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Accepted Donor Responses</div>
            <div className="kpi-card__value">
              {myRequests.reduce(
                (acc, r) => acc + (r.donorResponses || []).filter((d) => d.status === 'accepted').length,
                0
              )}
            </div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><ShieldCheck size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Unread Alerts</div>
            <div className="kpi-card__value">{unreadCount}</div>
          </div>
          <div className="kpi-card__icon"><Bell size={20} /></div>
        </div>
      </div>

      {activeTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {myRequests.length === 0 ? (
            <EmptyState
              title="No requests created yet"
              action={
                <button type="button" className="btn btn--primary" onClick={() => setActiveTab('create')}>
                  Create First Request
                </button>
              }
            />
          ) : (
            myRequests.map((req) => (
              <div key={req.id} className="card">
                <div className="card__header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                      <BloodGroupBadge bloodGroup={req.bloodGroup} />
                      <UrgencyBadge urgency={req.urgency} />
                      <RequestStatusBadge status={req.status} />
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.88rem', marginTop: 4 }}>
                      {req.hospitalName} · {req.area}, {req.city} · Required by {formatDateTime(req.requiredBy)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        setSelectedReqId(req.id);
                        setActiveTab('matches');
                      }}
                    >
                      <Search size={14} /> View Matches
                    </button>
                    {!['Fulfilled', 'Cancelled', 'Expired'].includes(req.status) && (
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setCancelTargetId(req.id)}
                      >
                        <XCircle size={14} /> Cancel Request
                      </button>
                    )}
                  </div>
                </div>

                <MultiDonorProgress request={req} />

                {/* Revealed Contacts for Accepted Donors */}
                {(req.donorResponses || []).some((r) => r.status === 'accepted') && (
                  <div className="alert alert--success" style={{ marginTop: '1rem' }}>
                    <ShieldCheck size={18} className="alert__icon" />
                    <div>
                      <strong>Consent-Unlocked Donor Contact(s):</strong>
                      {(req.donorResponses || [])
                        .filter((r) => r.status === 'accepted')
                        .map((r) => {
                          const d = donorMap.get(r.donorId);
                          return (
                            <div key={r.donorId} style={{ marginTop: 4 }}>
                              {d ? `${d.name} (${d.id}) · ${d.phone} · ${d.email}` : r.donorId}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {!['Fulfilled', 'Cancelled', 'Expired'].includes(req.status) && (
                  <BackupAssistancePanel
                    city={req.city}
                    bloodGroup={req.bloodGroup}
                    requestId={req.id}
                    showEmptyHeading={false}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <EmergencySosForm
          isEmergencySos={false}
          onCreated={(req) => {
            setSelectedReqId(req.id);
            setActiveTab('requests');
          }}
        />
      )}

      {activeTab === 'matches' && (
        <div className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">
                Smart Donor Matching {activeRequest ? `for ${activeRequest.id} (${activeRequest.bloodGroup}, ${activeRequest.city})` : ''}
              </h2>
              <p className="card__subtitle">
                Explainable Discovery Score ranking—not medical compatibility.
              </p>
            </div>
            {myRequests.length > 0 && (
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 200 }}
                aria-label="Select request to match"
                value={activeRequest?.id || ''}
                onChange={(e) => setSelectedReqId(e.target.value)}
              >
                {myRequests.map((r) => (
                  <option key={r.id} value={r.id}>{r.id} · {r.bloodGroup} · {r.city}</option>
                ))}
              </select>
            )}
          </div>
          <SmartMatchingPanel requestContext={activeRequest} compact />
        </div>
      )}

      {activeTab === 'directory' && (
        <div className="grid-2">
          <div className="card">
            <div className="card__header">
              <h2 className="card__title">Licensed Blood Banks</h2>
              <span className="badge badge--neutral">Verify Live Stock Directly</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(store.bloodBanks || []).slice(0, 5).map((bb) => (
                <div key={bb.id} className="card card--soft" style={{ padding: '0.85rem' }}>
                  <strong>{bb.name}</strong>
                  <div className="text-muted" style={{ fontSize: '0.84rem' }}>{bb.address}</div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 3 }}>
                    <a href={`tel:${bb.phone.replace(/[^\d+]/g, '')}`}>{bb.phone}</a> · {bb.email}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card__header">
              <h2 className="card__title">Partner Hospitals</h2>
              <span className="badge badge--fulfilled">Coordination Desks</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(store.hospitals || []).slice(0, 5).map((h) => (
                <div key={h.id} className="card card--soft" style={{ padding: '0.85rem' }}>
                  <strong>{h.name}</strong>
                  <div className="text-muted" style={{ fontSize: '0.84rem' }}>{h.address}</div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 3 }}>
                    <a href={`tel:${h.phone.replace(/[^\d+]/g, '')}`}>{h.phone}</a> · {h.email}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">Notifications ({userNotifications.length})</h2>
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
                style={{ padding: '0.9rem' }}
                onClick={() => !n.read && notificationService.markAsRead(n.id)}
                role="button"
                tabIndex={0}
              >
                <div style={{ fontWeight: 700 }}>{n.title}</div>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>{n.message}</div>
                <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                  {formatDateTime(n.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTargetId)}
        title="Cancel Blood Request?"
        message={`Are you sure you want to cancel request ${cancelTargetId}? Cancelled requests cannot be reopened.`}
        confirmLabel="Cancel Request"
        tone="danger"
        onCancel={() => setCancelTargetId(null)}
        onConfirm={handleConfirmCancel}
      />
    </DashboardLayout>
  );
}
