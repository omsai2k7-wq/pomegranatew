import React, { useMemo, useState } from 'react';
import { AlertOctagon, ExternalLink, Phone, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { CITIES } from '../utils/constants.js';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function RareNetworkPage() {
  const { store } = useStore();
  const [city, setCity] = useState('All');
  const [query, setQuery] = useState('');

  const rareProfiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (store.rareDonors || []).filter((r) => {
      if (city !== 'All' && r.city !== city) return false;
      if (!q) return true;
      return `${r.phenotype} ${r.city} ${r.area} ${r.alias}`.toLowerCase().includes(q);
    });
  }, [store.rareDonors, city, query]);

  const urgentRareRequests = useMemo(
    () => (store.bloodRequests || []).filter((r) => r.bloodGroup === 'Bombay (hh)'),
    [store.bloodRequests]
  );

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span className="section-kicker">Rare Blood Group Network</span>
              <h1>Rare Phenotypes &amp; Bombay (hh) Registry</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge--blood">Reference Lab Supervised</span>
              <PomegranatePhoto variant="spot" alt="" />
            </div>
          </div>
          <p className="text-muted" style={{ maxWidth: '66ch', marginBottom: 0 }}>
            Specialized discovery coordination for ultra-rare phenotypes including Bombay (hh / Oh),
            Rh-null, Duffy-null, and Kell-negative groups, alongside reference laboratory guidelines.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="card card--blush" style={{ borderWidth: 2, borderColor: 'var(--color-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <AlertOctagon size={28} color="#B51F36" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h2 style={{ color: 'var(--color-primary-dark)' }}>
                  Critical Rule: Bombay Phenotype (hh) Is NOT Ordinary Group O
                </h2>
                <p>
                  Routine forward ABO grouping can make Bombay (hh) red cells appear as group O
                  because they lack A and B antigens. However, Bombay (hh) individuals also lack the
                  foundational <strong>H antigen</strong> and naturally produce potent{' '}
                  <strong>anti-H antibodies</strong>.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>Ordinary group O (O+ or O-) blood must NEVER be presented as suitable or transfused</strong>{' '}
                  to a Bombay (hh) recipient—it causes severe hemolytic transfusion reactions.
                  Specialist reference laboratory confirmation (anti-H lectin &amp; reverse grouping) is mandatory.
                </p>
              </div>
            </div>
          </div>

          <MedicalDisclaimer />

          <div className="card card--soft">
            <div className="card__header">
              <div>
                <h2 className="card__title">National Rare Blood Reference Portals</h2>
                <p className="card__subtitle">
                  Direct verified resources for Bombay (hh) and extended immunohematology testing in India.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <a
                  href="https://www.bombaybloodgroup.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary btn--sm"
                >
                  <ExternalLink size={14} /> bombaybloodgroup.org
                </a>
                <a
                  href="https://niih.org.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary btn--sm"
                >
                  <ExternalLink size={14} /> ICMR-NIIH Mumbai
                </a>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>Urgent Rare Requests</h2>
            {urgentRareRequests.length === 0 ? (
              <EmptyState title="No active rare phenotype requests" description="Rare blood requests submitted via Emergency SOS appear here." />
            ) : (
              <div className="grid-2">
                {urgentRareRequests.map((req) => (
                  <div key={req.id} className="card card--soft" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                        <BloodGroupBadge bloodGroup={req.bloodGroup} />
                        <UrgencyBadge urgency={req.urgency} />
                      </div>
                      <RequestStatusBadge status={req.status} />
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.86rem', marginTop: '0.5rem' }}>
                      {req.hospitalName} · {req.city} · {req.unitsRequired} unit(s)
                    </div>
                    <div style={{ fontSize: '0.82rem', marginTop: '0.35rem' }}>{req.notes}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Rare Phenotype Registry &amp; Specialist Contacts</h2>
                <p className="card__subtitle">
                  Confidential anonymized registry entries paired with reference immunohematology coordination desks.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <div className="table-search" style={{ maxWidth: 320 }}>
                <Search size={16} className="table-search__icon" />
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search phenotype (e.g. Bombay hh, Rh-null)…"
                  aria-label="Search rare phenotypes"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 160 }}
                aria-label="Filter rare profiles by city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="All">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {rareProfiles.length === 0 ? (
              <EmptyState title="No rare registry profiles found" />
            ) : (
              <div className="grid-2">
                {rareProfiles.map((r) => (
                  <div key={r.id} className="card card--soft" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{r.alias}</strong>
                      <BloodGroupBadge bloodGroup={r.phenotype} />
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: '0.35rem' }}>
                      {r.area}, {r.city} ·{' '}
                      <span style={{ color: r.available ? '#335B3E' : '#77717A', fontWeight: 700 }}>
                        {r.available ? 'Standby Available' : 'Currently Unavailable'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', margin: '0.5rem 0' }}>{r.verifiedLabNote}</p>
                    <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-primary-dark)' }}>
                      <Phone size={13} /> {r.specialistContact}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
