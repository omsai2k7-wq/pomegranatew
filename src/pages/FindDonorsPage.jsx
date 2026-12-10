import React, { Suspense, lazy, useMemo, useState } from 'react';
import { SmartMatchingPanel } from '../components/SmartMatchingPanel.jsx';
import { LoadingState } from '../components/EmptyState.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { CITIES } from '../utils/constants.js';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

const NetworkMap = lazy(() =>
  import('../components/NetworkMap.jsx').then((m) => ({ default: m.NetworkMap }))
);

export function FindDonorsPage() {
  const { store } = useStore();
  const [mapCity, setMapCity] = useState('All');

  const mapPoints = useMemo(() => {
    const donorPts = (store.donors || [])
      .filter((d) => d.consentToContact)
      .map((d) => ({
        id: d.id,
        lat: d.lat,
        lng: d.lng,
        title: `${d.id} · ${d.bloodGroup} (${d.available ? 'Ready' : 'Unavailable'})`,
        subtitle: `Approximate area: ${d.area}, ${d.city}`,
        kind: 'donor',
      }));
    const bankPts = (store.bloodBanks || []).map((b) => ({
      id: b.id,
      lat: b.lat,
      lng: b.lng,
      title: b.name,
      subtitle: `${b.area}, ${b.city}`,
      kind: 'blood_bank',
    }));
    return [...donorPts, ...bankPts];
  }, [store.donors, store.bloodBanks]);

  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Smart Donor Discovery</span>
            <h1>Find Blood Donors</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              Search consented, rested community donors ranked by an explainable Discovery Score.
              Phone numbers and emails remain masked until a donor explicitly accepts your request.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <SmartMatchingPanel />

          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Approximate Donor &amp; Blood Bank Coverage Map</h2>
                <p className="card__subtitle">
                  Shows approximate locality markers only—exact home addresses are never published.
                </p>
              </div>
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 160 }}
                aria-label="Focus map city"
                value={mapCity}
                onChange={(e) => setMapCity(e.target.value)}
              >
                <option value="All">All 6 Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <Suspense fallback={<LoadingState label="Loading OpenStreetMap view…" />}>
              <NetworkMap points={mapPoints} focusCity={mapCity} height={360} />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
