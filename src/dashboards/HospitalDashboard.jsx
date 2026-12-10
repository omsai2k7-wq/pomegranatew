import React, { Suspense, lazy, useMemo, useState } from 'react';
import { BarChart3, ClipboardList, Hospital, PlusCircle, Search, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { requestService } from '../services/index.js';
import { ALLOWED_STATUS_TRANSITIONS } from '../utils/constants.js';
import { formatDateTime } from '../utils/date.js';
import { EmergencySosForm } from '../components/EmergencySosForm.jsx';
import { SmartMatchingPanel } from '../components/SmartMatchingPanel.jsx';
import { MultiDonorProgress } from '../components/MultiDonorProgress.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { LoadingState } from '../components/EmptyState.jsx';

const AnalyticsCharts = lazy(() =>
  import('../components/AnalyticsCharts.jsx').then((m) => ({ default: m.AnalyticsCharts }))
);

export function HospitalDashboard() {
  const { store, currentUser, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('requests');
  const [matchingReqId, setMatchingReqId] = useState(null);

  const hospital = useMemo(
    () => (store.hospitals || []).find((h) => h.id === currentUser?.linkedEntityId) || store.hospitals?.[0],
    [store.hospitals, currentUser]
  );

  const authorizedRequests = useMemo(() => {
    const all = store.bloodRequests || [];
    const exactOrCity = all.filter(
      (r) => r.hospitalId === hospital?.id || r.city === hospital?.city
    );
    return exactOrCity.length ? exactOrCity : all;
  }, [store.bloodRequests, hospital]);

  const donorMap = useMemo(
    () => new Map((store.donors || []).map((d) => [d.id, d])),
    [store.donors]
  );

  const activeMatchingReq =
    authorizedRequests.find((r) => r.id === matchingReqId) || authorizedRequests[0] || null;

  const navItems = [
    { id: 'requests', label: 'Authorized Requests', icon: ClipboardList, badge: authorizedRequests.length },
    { id: 'matching', label: 'Coordinate & Match', icon: Search },
    { id: 'create', label: 'New Hospital Request', icon: PlusCircle },
    { id: 'reports', label: 'Activity Reports', icon: BarChart3 },
    { id: 'profile', label: 'Hospital Profile', icon: Hospital },
  ];

  const handleAdvanceStatus = async (reqId, nextStatus) => {
    try {
      await requestService.updateRequestStatus(
        reqId,
        nextStatus,
        `Updated by ${hospital?.name || 'Hospital Coordinator'}`
      );
      addToast('Request Status Updated', `${reqId} → ${nextStatus}`);
    } catch (err) {
      addToast('Status update blocked', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title={`Hospital Coordinator Hub · ${hospital?.name || ''}`}
      subtitle={`${hospital?.id} · ${hospital?.area}, ${hospital?.city}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Authorized Requests</div>
            <div className="kpi-card__value">{authorizedRequests.length}</div>
          </div>
          <div className="kpi-card__icon"><ClipboardList size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Active In Progress</div>
            <div className="kpi-card__value">
              {authorizedRequests.filter((r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)).length}
            </div>
          </div>
          <div className="kpi-card__icon"><Search size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Accepted Donor Units</div>
            <div className="kpi-card__value">
              {authorizedRequests.reduce(
                (acc, r) => acc + (r.donorResponses || []).filter((d) => d.status === 'accepted').length,
                0
              )}
            </div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><ShieldCheck size={20} /></div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Fulfilled Cases</div>
            <div className="kpi-card__value">
              {authorizedRequests.filter((r) => r.status === 'Fulfilled').length}
            </div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success"><Hospital size={20} /></div>
        </div>
      </div>

      {activeTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {authorizedRequests.map((req) => {
            const nextStatuses = (ALLOWED_STATUS_TRANSITIONS[req.status] || []).filter(
              (s) => !['Cancelled', 'Expired'].includes(s)
            );
            return (
              <div key={req.id} className="card">
                <div className="card__header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                      <BloodGroupBadge bloodGroup={req.bloodGroup} />
                      <UrgencyBadge urgency={req.urgency} />
                      <RequestStatusBadge status={req.status} />
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.86rem', marginTop: 4 }}>
                      {req.hospitalName} · Required by {formatDateTime(req.requiredBy)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setMatchingReqId(req.id);
                      setActiveTab('matching');
                    }}
                  >
                    <Search size={14} /> Run Smart Match
                  </button>
                </div>

                <MultiDonorProgress request={req} />

                {(req.donorResponses || []).length > 0 && (
                  <div style={{ marginTop: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <strong style={{ fontSize: '0.85rem' }}>Donor Responses:</strong>
                    {req.donorResponses.map((resp) => {
                      const d = donorMap.get(resp.donorId);
                      return (
                        <div key={resp.donorId} className="card card--soft" style={{ padding: '0.65rem 0.9rem', fontSize: '0.84rem' }}>
                          <strong>{resp.donorId}</strong> ({resp.status}) · {resp.note}
                          {resp.status === 'accepted' && d && (
                            <span style={{ color: '#335B3E', fontWeight: 600 }}>
                              {' '}· Contact Unlocked: {d.name}, {d.phone}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {nextStatuses.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {nextStatuses.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => handleAdvanceStatus(req.id, st)}
                      >
                        Advance to {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'matching' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">
              Smart Donor Discovery {activeMatchingReq ? `· ${activeMatchingReq.id}` : ''}
            </h2>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 210 }}
              aria-label="Select request to match"
              value={activeMatchingReq?.id || ''}
              onChange={(e) => setMatchingReqId(e.target.value)}
            >
              {authorizedRequests.map((r) => (
                <option key={r.id} value={r.id}>{r.id} · {r.bloodGroup} · {r.city}</option>
              ))}
            </select>
          </div>
          <SmartMatchingPanel requestContext={activeMatchingReq} compact />
        </div>
      )}

      {activeTab === 'create' && (
        <EmergencySosForm
          isEmergencySos={false}
          onCreated={() => setActiveTab('requests')}
        />
      )}

      {activeTab === 'reports' && (
        <Suspense fallback={<LoadingState label="Loading hospital activity charts…" />}>
          <AnalyticsCharts />
        </Suspense>
      )}

      {activeTab === 'profile' && hospital && (
        <div className="card" style={{ maxWidth: 640 }}>
          <h2 className="card__title">Hospital Coordination Desk Profile</h2>
          <p><strong>Hospital:</strong> {hospital.name}</p>
          <p><strong>ID:</strong> <span className="mono">{hospital.id}</span></p>
          <p><strong>Address:</strong> {hospital.address}</p>
          <p><strong>Coordinator Desk:</strong> {hospital.phone} · {hospital.email}</p>
          {hospital.website && (
            <p style={{ marginBottom: 0 }}>
              <strong>Website:</strong>{' '}
              <a href={hospital.website} target="_blank" rel="noopener noreferrer">{hospital.website}</a>
            </p>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
