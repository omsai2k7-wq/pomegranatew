import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Building2, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { CITIES } from '../utils/constants.js';
import { BloodGroupBadge } from '../components/StatusBadge.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { LoadingState } from '../components/EmptyState.jsx';

const NetworkMap = lazy(() =>
  import('../components/NetworkMap.jsx').then((m) => ({ default: m.NetworkMap }))
);

export function BloodBanksPage() {
  const { store } = useStore();
  const [cityFilter, setCityFilter] = useState('All');

  const filteredBanks = useMemo(
    () =>
      (store.bloodBanks || []).filter(
        (b) => cityFilter === 'All' || b.city === cityFilter
      ),
    [store.bloodBanks, cityFilter]
  );

  const inventoryRows = useMemo(() => {
    const bankMap = new Map((store.bloodBanks || []).map((b) => [b.id, b]));
    return (store.bloodInventory || [])
      .map((inv) => ({
        ...inv,
        bloodBankName: bankMap.get(inv.bloodBankId)?.name || inv.bloodBankId,
        city: bankMap.get(inv.bloodBankId)?.city || '',
      }))
      .filter((row) => cityFilter === 'All' || row.city === cityFilter);
  }, [store.bloodInventory, store.bloodBanks, cityFilter]);

  const mapPoints = filteredBanks.map((b) => ({
    id: b.id,
    lat: b.lat,
    lng: b.lng,
    title: b.name,
    subtitle: `${b.area}, ${b.city}`,
    kind: 'blood_bank',
  }));

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span className="section-kicker">Licensed Centres Directory</span>
              <h1>Blood Banks Directory</h1>
            </div>
            <span className="badge badge--neutral">Confirm Live Stock Directly With Centre</span>
          </div>
          <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
            Regional licensed blood centres across Bengaluru, Chennai, Hyderabad, Mumbai, Pune, and
            New Delhi. Call the blood bank desk directly to verify real-time component availability.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <MedicalDisclaimer />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label htmlFor="bb-city-filter" className="form-label" style={{ margin: 0 }}>
              Filter by City:
            </label>
            <select
              id="bb-city-filter"
              className="form-control"
              style={{ width: 'auto', minWidth: 180 }}
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              <option value="All">All Cities ({store.bloodBanks?.length || 0})</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            {filteredBanks.map((bank) => (
              <div key={bank.id} className="card">
                <div className="card__header">
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Building2 size={18} color="#B51F36" />
                    <h3 className="card__title">{bank.name}</h3>
                  </div>
                  <span className="badge badge--fulfilled">Licensed Centre</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '0.5rem' }}>
                  {bank.address}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.8rem' }}>
                  <span className="badge badge--neutral">{bank.city} · {bank.area}</span>
                  <span className={`badge ${bank.open24x7 ? 'badge--fulfilled' : 'badge--neutral'}`}>
                    <Clock size={12} /> {bank.open24x7 ? '24x7 Emergency Desk' : 'Standard Hours'}
                  </span>
                  {bank.componentSeparation && (
                    <span className="badge badge--notified">Component Separation</span>
                  )}
                </div>
                <div className="mono text-muted" style={{ fontSize: '0.78rem', marginTop: '0.6rem' }}>
                  Reg Ref: {bank.licenseCode} · Desk: {bank.phone}
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Recorded Blood Bank Inventory</h2>
                <p className="card__subtitle">
                  Indicative stock updated by participating blood bank desks — always verify live availability directly by phone.
                </p>
              </div>
              <span className="badge badge--neutral">Indicative Stock · Verify Directly</span>
            </div>
            <DataTable
              rows={inventoryRows}
              searchKeys={['bloodBankName', 'city', 'bloodGroup', 'status']}
              searchPlaceholder="Search bank, city, or blood group…"
              columns={[
                { key: 'id', label: 'Entry ID', sortable: true },
                { key: 'bloodBankName', label: 'Blood Bank', sortable: true },
                { key: 'city', label: 'City', sortable: true },
                {
                  key: 'bloodGroup',
                  label: 'Group',
                  sortable: true,
                  render: (r) => <BloodGroupBadge bloodGroup={r.bloodGroup} />,
                },
                { key: 'unitsAvailable', label: 'Recorded Units', sortable: true },
                {
                  key: 'status',
                  label: 'Stock Status',
                  sortable: true,
                  render: (r) => (
                    <span className={`badge ${r.unitsAvailable > 2 ? 'badge--fulfilled' : r.unitsAvailable > 0 ? 'badge--urgent' : 'badge--neutral'}`}>
                      {r.status}
                    </span>
                  ),
                },
              ]}
            />
          </div>

          <div className="card">
            <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>Blood Bank Map View</h2>
            <Suspense fallback={<LoadingState label="Loading blood banks map…" />}>
              <NetworkMap points={mapPoints} focusCity={cityFilter} height={340} />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
