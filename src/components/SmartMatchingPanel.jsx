import React, { useMemo, useState } from 'react';
import { HelpCircle, MapPin, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  ALL_BLOOD_GROUPS_WITH_RARE,
  CITIES,
  URGENCY_LEVELS,
} from '../utils/constants.js';
import { searchAndRankDonors } from '../utils/matching.js';
import { formatDateShort } from '../utils/date.js';
import { useStore } from '../context/StoreContext.jsx';
import { BloodGroupBadge } from './StatusBadge.jsx';
import { MedicalDisclaimer } from './MedicalDisclaimer.jsx';
import { BackupAssistancePanel } from './BackupAssistancePanel.jsx';

export function SmartMatchingPanel({
  initialFilters = {},
  requestContext = null,
  compact = false,
}) {
  const { store, currentUser } = useStore();
  const [filters, setFilters] = useState({
    bloodGroup: requestContext?.bloodGroup || initialFilters.bloodGroup || 'All',
    city: requestContext?.city || initialFilters.city || 'All',
    area: initialFilters.area || '',
    maxDistanceKm: initialFilters.maxDistanceKm || '',
    includeUnavailable: false,
    lastDonationStatus: 'eligible',
    urgency: requestContext?.urgency || 'Urgent',
    responseStatus: 'All',
  });

  const [expandedWhyId, setExpandedWhyId] = useState(null);

  const matches = useMemo(
    () => searchAndRankDonors(store.donors || [], filters, requestContext, currentUser),
    [store.donors, filters, requestContext, currentUser]
  );

  const handleExpandRadius = () => {
    setFilters((prev) => ({
      ...prev,
      city: 'All',
      area: '',
      maxDistanceKm: '',
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <MedicalDisclaimer compact />

      {filters.bloodGroup === 'Bombay (hh)' && (
        <div className="alert alert--danger" role="alert">
          <div>
            <strong>Bombay Phenotype (hh) Safety Guard Active:</strong> Ordinary blood group O
            donors are <strong>strictly excluded</strong> and must never be presented as suitable for
            Bombay (hh). Contact the Rare Blood Group Network and an immunohematology reference lab
            immediately.
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="card" style={{ padding: compact ? '1rem' : '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <SlidersHorizontal size={17} color="#B51F36" />
          <strong>Smart Donor Discovery Filters</strong>
          <span className="badge badge--neutral" style={{ marginLeft: 'auto' }}>
            Discovery Score (Not Medical Compatibility)
          </span>
        </div>

        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-bg">Blood Group</label>
            <select
              id="match-bg"
              className="form-control"
              value={filters.bloodGroup}
              onChange={(e) => setFilters((p) => ({ ...p, bloodGroup: e.target.value }))}
            >
              <option value="All">All Groups</option>
              {ALL_BLOOD_GROUPS_WITH_RARE.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-city">City</label>
            <select
              id="match-city"
              className="form-control"
              value={filters.city}
              onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-area">Area / Locality</label>
            <input
              id="match-area"
              type="text"
              className="form-control"
              placeholder="e.g. Indiranagar"
              value={filters.area}
              onChange={(e) => setFilters((p) => ({ ...p, area: e.target.value }))}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-dist">Distance Radius</label>
            <select
              id="match-dist"
              className="form-control"
              value={filters.maxDistanceKm}
              onChange={(e) => setFilters((p) => ({ ...p, maxDistanceKm: e.target.value }))}
            >
              <option value="">Any Distance</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
              <option value="100">Within 100 km</option>
              <option value="500">Within 500 km</option>
            </select>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-urg">Urgency</label>
            <select
              id="match-urg"
              className="form-control"
              value={filters.urgency}
              onChange={(e) => setFilters((p) => ({ ...p, urgency: e.target.value }))}
            >
              {URGENCY_LEVELS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="match-window">Donation Window</label>
            <select
              id="match-window"
              className="form-control"
              value={filters.lastDonationStatus}
              onChange={(e) => setFilters((p) => ({ ...p, lastDonationStatus: e.target.value }))}
            >
              <option value="eligible">Outside 90-day rest window</option>
              <option value="all">Include recently rested</option>
            </select>
          </div>

          {requestContext && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="match-resp">Response Status</label>
              <select
                id="match-resp"
                className="form-control"
                value={filters.responseStatus}
                onChange={(e) => setFilters((p) => ({ ...p, responseStatus: e.target.value }))}
              >
                <option value="All">All Responses</option>
                <option value="accepted">Accepted</option>
                <option value="pending">Pending</option>
                <option value="declined">Declined</option>
                <option value="none">Not Yet Responded</option>
              </select>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={filters.includeUnavailable}
              onChange={(e) => setFilters((p) => ({ ...p, includeUnavailable: e.target.checked }))}
            />
            Show unavailable / resting donors (with exclusion reason)
          </label>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>
            <strong>{matches.length}</strong> discovery result(s) shown · Non-consented donors hidden
          </span>
        </div>
      </div>

      {/* Results or No Donor Found Backup Panel */}
      {matches.length === 0 ? (
        <BackupAssistancePanel
          city={filters.city}
          bloodGroup={filters.bloodGroup}
          requestId={requestContext?.id || null}
          onExpandRadius={handleExpandRadius}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {matches.map((m) => {
            const isExpanded = expandedWhyId === m.id;
            return (
              <div key={m.id} className="match-card">
                <div className="match-card__top">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                        {m.id}
                      </span>
                      <strong style={{ fontSize: '1.05rem' }}>{m.displayName}</strong>
                      <BloodGroupBadge bloodGroup={m.bloodGroup} />
                      {m.eligibility.readyNow ? (
                        <span className="badge badge--fulfilled">Ready Now</span>
                      ) : (
                        <span className="badge badge--expired">Resting / Unavailable</span>
                      )}
                      {m.responseStatus !== 'none' && (
                        <span className="badge badge--notified">Response: {m.responseStatus}</span>
                      )}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={14} /> {m.area}, {m.city}
                        {m.distanceKm !== null ? ` (~${m.distanceKm} km)` : ''}
                      </span>
                      <span>
                        Last recorded donation: {m.lastDonationDate ? formatDateShort(m.lastDonationDate) : 'None recorded'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className={`match-score-pill ${m.matchScore < 70 ? 'match-score-pill--mid' : ''}`}>
                      <Sparkles size={15} /> {m.matchScore}% Discovery Match
                    </span>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedWhyId(isExpanded ? null : m.id)}
                    >
                      <HelpCircle size={14} /> {isExpanded ? 'Hide Why' : 'Why this match?'}
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: '0.88rem', color: 'var(--color-text)' }}>
                  {m.explanation}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', paddingTop: '0.25rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <ShieldCheck size={15} color={m.contactRevealed ? '#477A55' : '#77717A'} />
                    {m.contactRevealed ? (
                      <>
                        <strong>Contact Unlocked (Donor Accepted):</strong> {m.phone} · {m.email}
                      </>
                    ) : (
                      <>
                        <strong>Contact Protected:</strong> {m.phone} (revealed only after donor consents & accepts a request)
                      </>
                    )}
                  </span>
                </div>

                {isExpanded && (
                  <div className="match-breakdown" aria-label="Match score breakdown">
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                      Explainable Discovery Score Breakdown (Discovery Ranking Only — Not Medical Compatibility)
                    </div>
                    {m.factors.map((f) => (
                      <div key={f.key} className="match-factor-row">
                        <div>
                          <strong>{f.label}</strong>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{f.reason}</div>
                        </div>
                        <div className="progress-track" style={{ height: 8 }}>
                          <div
                            className="progress-fill"
                            style={{ width: `${Math.round((f.earned / f.max) * 100)}%` }}
                          />
                        </div>
                        <div className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {f.earned}/{f.max}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
