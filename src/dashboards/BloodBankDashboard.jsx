import React, { Suspense, lazy, useMemo, useState } from 'react';
import { BarChart3, Building2, ClipboardList, Package } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { analyticsService, requestService } from '../services/index.js';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { EmptyState, LoadingState } from '../components/EmptyState.jsx';
import { ALLOWED_STATUS_TRANSITIONS } from '../utils/constants.js';
import { formatDateShort } from '../utils/date.js';

const AnalyticsCharts = lazy(() =>
  import('../components/AnalyticsCharts.jsx').then((m) => ({ default: m.AnalyticsCharts }))
);

export function BloodBankDashboard() {
  const { store, currentUser, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('inventory');

  const bank = useMemo(
    () => (store.bloodBanks || []).find((b) => b.id === currentUser?.linkedEntityId) || store.bloodBanks?.[0],
    [store.bloodBanks, currentUser]
  );

  const myInventory = useMemo(
    () => (store.bloodInventory || []).filter((i) => i.bloodBankId === bank?.id),
    [store.bloodInventory, bank]
  );

  const incomingRequests = useMemo(
    () =>
      (store.bloodRequests || []).filter(
        (r) => r.backupRequested || r.city === bank?.city
      ),
    [store.bloodRequests, bank]
  );

  const navItems = [
    { id: 'inventory', label: 'Inventory & Status', icon: Package },
    { id: 'requests', label: 'Assistance Requests', icon: ClipboardList, badge: incomingRequests.length },
    { id: 'analytics', label: 'Inventory Analytics', icon: BarChart3 },
    { id: 'profile', label: 'Blood Bank Profile', icon: Building2 },
  ];

  const handleUpdateUnits = async (invId, nextUnits) => {
    try {
      await analyticsService.updateInventoryItem(invId, Math.max(0, Number(nextUnits)));
      addToast('Inventory Updated', `Updated ${invId} to ${Math.max(0, Number(nextUnits))} units.`);
    } catch (err) {
      addToast('Update blocked', err.message, 'error');
    }
  };

  const handleAdvanceStatus = async (reqId, nextStatus) => {
    try {
      await requestService.updateRequestStatus(
        reqId,
        nextStatus,
        `Coordinated by ${bank?.name || 'Blood Bank'}`
      );
      addToast('Request Updated', `${reqId} moved to ${nextStatus}.`);
    } catch (err) {
      addToast('Transition failed', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title={`Blood Bank Hub · ${bank?.name || ''}`}
      subtitle={`${bank?.id} · ${bank?.area}, ${bank?.city}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="alert alert--warning" style={{ marginBottom: '1.25rem' }}>
        <div>
          <strong>Indicative Stock Notice:</strong> Portal stock counts help coordinate searches
          but do not replace live blood bank crossmatching or bedside verification.
        </div>
      </div>

      {activeTab === 'inventory' && (
        <div className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Manage Recorded Stock ({myInventory.length} groups)</h2>
              <p className="card__subtitle">Adjustments immediately update the public Blood Banks Directory.</p>
            </div>
            <span className="badge badge--neutral">Indicative Stock</span>
          </div>

          {myInventory.length === 0 ? (
            <EmptyState title="No inventory records yet" description="Reset or restore baseline data, or register stock entries." />
          ) : (
            <div className="grid-3">
              {myInventory.map((item) => (
                <div key={item.id} className="card card--soft">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <BloodGroupBadge bloodGroup={item.bloodGroup} />
                    <span className={`badge ${item.unitsAvailable > 2 ? 'badge--fulfilled' : item.unitsAvailable > 0 ? 'badge--urgent' : 'badge--neutral'}`}>
                      {item.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBlock: '0.5rem' }}>
                    {item.unitsAvailable} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>units</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => handleUpdateUnits(item.id, item.unitsAvailable - 1)}
                    >
                      −1
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => handleUpdateUnits(item.id, item.unitsAvailable + 1)}
                    >
                      +1
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="card">
          <h2 className="card__title" style={{ marginBottom: '1rem' }}>
            Incoming Assistance &amp; Regional Requests
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {incomingRequests.map((req) => {
              const nextOptions = (ALLOWED_STATUS_TRANSITIONS[req.status] || []).filter(
                (s) => !['Cancelled', 'Expired'].includes(s)
              );
              return (
                <div key={req.id} className="card card--soft" style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                      <BloodGroupBadge bloodGroup={req.bloodGroup} />
                      <UrgencyBadge urgency={req.urgency} />
                      <RequestStatusBadge status={req.status} />
                      {req.backupRequested && <span className="badge badge--urgent">Backup Escalation</span>}
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                      Due {formatDateShort(req.requiredBy)}
                    </span>
                  </div>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.88rem' }}>
                    {req.hospitalName} ({req.city}) · {req.unitsRequired} unit(s)
                  </div>
                  {nextOptions.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                      {nextOptions.map((st) => (
                        <button
                          key={st}
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => handleAdvanceStatus(req.id, st)}
                        >
                          Move to {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <Suspense fallback={<LoadingState label="Loading analytics charts…" />}>
          <AnalyticsCharts />
        </Suspense>
      )}

      {activeTab === 'profile' && bank && (
        <div className="card" style={{ maxWidth: 640 }}>
          <h2 className="card__title">Blood Bank Profile</h2>
          <p><strong>Facility:</strong> {bank.name}</p>
          <p><strong>Registration Ref:</strong> <span className="mono">{bank.licenseCode}</span></p>
          <p><strong>Address:</strong> {bank.address}</p>
          <p><strong>Operating Hours:</strong> {bank.open24x7 ? '24x7 Emergency Service' : 'Day Hours'}</p>
          <p style={{ marginBottom: 0 }}>
            <strong>Component Separation:</strong> {bank.componentSeparation ? 'Available' : 'Whole blood only'}
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
