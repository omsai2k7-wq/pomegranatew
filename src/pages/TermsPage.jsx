import React from 'react';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function TermsPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Platform Guidelines</span>
            <h1>Terms &amp; Conditions</h1>
            <p className="text-muted" style={{ marginBottom: 0 }}>
              Scope, safety boundaries, and responsible use of Pomegranate.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 880, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h3>1. Coordination Platform — Not a Medical Service</h3>
            <p>
              Pomegranate provides community discovery and coordination workflows only. It does not
              perform medical screening, infectious disease testing, blood grouping, crossmatching,
              or clinical transfusion decisions.
            </p>
            <h3>2. No Guarantee of Stock or Compatibility</h3>
            <p>
              Discovery Scores (0–100%) are ranking heuristics for donor discovery and never imply
              medical compatibility. Blood availability figures reflect updates submitted by
              participating blood centres; always verify live component availability and
              crossmatching directly with the licensed blood bank.
            </p>
            <h3>3. Rare Phenotype Safety</h3>
            <p>
              For rare requests such as Bombay phenotype (hh), ordinary group O blood must never be
              assumed compatible. Only licensed immunohematology reference laboratories may
              determine compatibility.
            </p>
            <h3>4. Voluntary Participation &amp; Respectful Conduct</h3>
            <p style={{ marginBottom: 0 }}>
              Pomegranate strictly supports voluntary, non-remunerated donation coordination. Misuse
              or harassment results in account suspension by platform administrators.
            </p>
          </div>

          <MedicalDisclaimer />
        </div>
      </section>
    </div>
  );
}
