import React from 'react';
import { Link } from 'react-router-dom';
import { REQUEST_STATUSES, MATCH_WEIGHTS } from '../utils/constants.js';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { RequestStatusBadge } from '../components/StatusBadge.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function HowItWorksPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Platform Architecture &amp; Flow</span>
            <h1>How Pomegranate Works</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              From emergency request submission and duplicate screening to explainable discovery
              scoring, multi-donor unit tracking, and licensed blood bank coordination.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="card">
            <h3>1. Tracked Request Lifecycle</h3>
            <p className="text-muted">
              Every blood request moves through clear, timestamped coordination stages from initial
              submission to fulfilment.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {REQUEST_STATUSES.map((s) => (
                <RequestStatusBadge key={s} status={s} />
              ))}
            </div>
          </div>

          <div className="card">
            <h3>2. Explainable Discovery Score (0–100%)</h3>
            <p className="text-muted">
              Remember: this is a <strong>discovery score, not medical compatibility</strong>. Here are
              the exact documented weights used by Pomegranate:
            </p>
            <div className="grid-3">
              <div className="card card--soft">
                <strong>Blood Group Alignment ({MATCH_WEIGHTS.bloodGroupSuitability} pts)</strong>
                <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 0 }}>
                  Exact match earns 30; preliminary ABO/Rh alignment earns 20; Bombay (hh) strictly blocks ordinary group O.
                </p>
              </div>
              <div className="card card--soft">
                <strong>Proximity ({MATCH_WEIGHTS.proximity} pts)</strong>
                <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 0 }}>
                  Calculated via Haversine distance &amp; city/area matching between request hospital and donor locality.
                </p>
              </div>
              <div className="card card--soft">
                <strong>Availability ({MATCH_WEIGHTS.availability} pts)</strong>
                <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 0 }}>
                  Requires explicit opt-in consent, available toggle, and being outside the conservative 90-day resting window.
                </p>
              </div>
              <div className="card card--soft">
                <strong>Profile Completeness ({MATCH_WEIGHTS.profileCompleteness} pts)</strong>
                <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 0 }}>
                  Rewards complete locality, postal code, and preferred contact method for smoother coordination.
                </p>
              </div>
              <div className="card card--soft">
                <strong>Response Status ({MATCH_WEIGHTS.responseStatus} pts)</strong>
                <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 0 }}>
                  Reflects donor responsiveness and active acceptance status for the request.
                </p>
              </div>
            </div>
          </div>

          <MedicalDisclaimer />

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/find-donors" className="btn btn--primary">Search Blood Donors</Link>
            <Link to="/emergency-assistance" className="btn btn--secondary">Open Emergency SOS</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
