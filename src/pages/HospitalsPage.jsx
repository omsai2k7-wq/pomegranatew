import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Globe, Hospital, Mail, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { CITIES } from '../utils/constants.js';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { LoadingState } from '../components/EmptyState.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

const NetworkMap = lazy(() =>
  import('../components/NetworkMap.jsx').then((m) => ({ default: m.NetworkMap }))
);

export function HospitalsPage() {
  const { store } = useStore();
  const [cityFilter, setCityFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (store.hospitals || []).filter((h) => {
      if (cityFilter !== 'All' && h.city !== cityFilter) return false;
      if (!q) return true;
      return `${h.name} ${h.area} ${h.city}`.toLowerCase().includes(q);
    });
  }, [store.hospitals, cityFilter, search]);

  const mapPoints = filtered.map((h) => ({
    id: h.id,
    lat: h.lat,
    lng: h.lng,
    title: h.name,
    subtitle: `${h.area}, ${h.city} · ${h.phone}`,
    kind: 'hospital',
  }));

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span className="section-kicker">Hospital Coordination Network</span>
              <h1>Hospitals Directory</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge--fulfilled">6-City Network</span>
              <PomegranatePhoto variant="spot" alt="" />
            </div>
          </div>
          <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
            Verified partner hospitals across Bengaluru, Chennai, Hyderabad, Mumbai, Pune, and New Delhi
            with direct emergency desk phone numbers, emails, and websites.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <MedicalDisclaimer />

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="search"
              className="form-control"
              style={{ maxWidth: 320 }}
              placeholder="Search hospital name or locality…"
              aria-label="Search hospital name or locality"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 160 }}
              aria-label="Filter hospitals by city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            {filtered.map((h) => (
              <div key={h.id} className="card">
                <div className="card__header">
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Hospital size={18} color="#2563EB" />
                    <h3 className="card__title">{h.name}</h3>
                  </div>
                  <span className="badge badge--fulfilled">
                    {h.emergencyDesk ? '24x7 Emergency Desk' : 'Coordination Desk'}
                  </span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '0.55rem' }}>
                  {h.address}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.65rem', fontSize: '0.8rem' }}>
                  <span className="badge badge--neutral">{h.city} · {h.area}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.82rem', alignItems: 'center' }}>
                  <a href={`tel:${h.phone.replace(/[^\d+]/g, '')}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                    <Phone size={13} /> {h.phone}
                  </a>
                  {h.email && (
                    <a href={`mailto:${h.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--color-muted)' }}>
                      <Mail size={13} /> {h.email}
                    </a>
                  )}
                  {h.website && (
                    <a
                      href={h.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--color-primary-dark)' }}
                    >
                      <Globe size={13} /> Website
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>Hospital Locations Map</h2>
            <Suspense fallback={<LoadingState label="Loading hospital map…" />}>
              <NetworkMap points={mapPoints} focusCity={cityFilter} height={340} />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
