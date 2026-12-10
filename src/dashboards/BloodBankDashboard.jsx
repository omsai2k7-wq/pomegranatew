import React, { Suspense, lazy, useMemo, useState } from 'react';
import { BarChart3, Building2, ClipboardList, Package, Plus } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { analyticsService, requestService } from '../services/index.js';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { EmptyState, LoadingState } from '../components/EmptyState.jsx';
import { ALLOWED_STATUS_TRANSITIONS, BLOOD_GROUPS } from '../utils/constants.js';
import { formatDateShort } from '../utils/date.js';

const AnalyticsCharts = lazy(() =>
  import('../components/AnalyticsCharts.jsx').then((m) => ({ default: m.AnalyticsCharts }))
);

export function BloodBankDashboard() {
  const { store, currentUser, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('inventory');
  const [newGroup, setNewGroup] = useState('O+');
  const [newUnits, setNewUnits] = useState(2);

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
      addToast('Inventory Published', `Updated ${invId} to ${Math.max(0, Number(nextUnits))} units.`);
    } catch (err) {
      addToast('Update blocked', err.message, 'error');
    }
  };

  const handleAddOrPublishGroup = async (e) => {
    e.preventDefault();
    if (!bank?.id) return;
    try {
      await analyticsService.upsertInventoryGroup(bank.id, newGroup, Number(newUnits));
      addToast('Availability Published', `Published ${newGroup} (${Math.max(0, Number(newUnits))} units) for ${bank.name}.`);
    } catch (err) {
      addToast('Publish failed', err.message, 'error');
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
      subtitle={`${bank?.area}, ${bank?.city} · ${bank?.phone || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="alert alert--info" style={{ marginBottom: '1.25rem' }}>
        <div>
          <strong>Live Desk Publishing:</strong> Updates published here appear immediately in the
          Pomegranate Blood Banks Directory and hospital backup assistance checks.
        </div>
      </div>

      {activeTab === 'inventory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Publish or Update Component Availability</h2>
                <p className="card__subtitle">
                  Set current desk availability for any blood group at {bank?.name}.
                </p>
              </div>
              <span className="badge badge--fulfilled">Centre Desk</span>
            </div>

            <form
              onSubmit={handleAddOrPublishGroup}
              style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}
            >
              <div className="form-field" style={{ marginBottom: 0, minWidth: 140 }}>
                <label className="form-label" htmlFor="bb-add-bg">Blood Group</label>
                <select
                  id="bb-add-bg"
                  className="form-control"
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div className="form-field" style={{ marginBottom: 0, width: 130 }}>
                <label className="form-label" htmlFor="bb-add-units">Units Available</label>
                <input
                  id="bb-add-units"
                  type="number"
                  min={0}
                  max={200}
                  className="form-control"
                  value={newUnits}
                  onChange={(e) => setNewUnits(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn--primary">
                <Plus size={15} /> Publish Stock
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Managed Blood Groups ({myInventory.length})</h2>
                <p className="card__subtitle">Adjust unit counts directly as units are issued or replenished.</p>
              </div>
            </div>

            {myInventory.length === 0 ? (
              <EmptyState
                title="No blood groups published yet"
                description="Use the form above to publish component availability for your blood bank desk."
              />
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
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
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {item.publishedByDesk ? 'Live on directory' : 'Unpublished'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
          <p><strong>Category:</strong> {bank.category || 'Licensed Blood Centre'}</p>
          <p><strong>Address:</strong> {bank.address}</p>
          <p><strong>Desk Phone:</strong> {bank.phone}</p>
          <p><strong>Email:</strong> {bank.email}</p>
          {bank.website && (
            <p>
              <strong>Website:</strong>{' '}
              <a href={bank.website} target="_blank" rel="noopener noreferrer">{bank.website}</a>
            </p>
          )}
          <p><strong>Operating Hours:</strong> {bank.open24x7 ? '24x7 Emergency Service' : 'Day Hours'}</p>
          <p style={{ marginBottom: 0 }}>
            <strong>Component Separation:</strong> {bank.componentSeparation ? 'Available' : 'Whole blood only'}
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
