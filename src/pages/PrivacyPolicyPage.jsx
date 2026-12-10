import React from 'react';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';

export function PrivacyPolicyPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker">Trust &amp; Data Protection</span>
          <h1>Privacy Policy</h1>
          <p className="text-muted" style={{ marginBottom: 0 }}>
            How Pomegranate minimizes personal exposure and enforces consent-first contact sharing.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 880, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h3>1. Consent-First Contact Visibility</h3>
            <p>
              Donors are never displayed with personal phone numbers or email addresses on public
              discovery pages or community boards. Contact information is masked in the interface
              and withheld in the service layer until a donor explicitly accepts an emergency request.
            </p>
            <h3>2. Public Board Anonymization</h3>
            <p>
              The Community Emergency Board publishes only Request ID, blood group, city, urgency,
              units required, and coordination status. Patient names and clinical notes are excluded.
            </p>
            <h3>3. Local Workspace Storage &amp; Passwords</h3>
            <p>
              When operating offline or without Firebase cloud configuration, workspace data persists
              locally inside your browser’s <code>localStorage</code> under key{' '}
              <code>pomegranate:v2</code>. Passwords are stored exclusively as salted hashes and are
              never exposed in user profiles or public listings.
            </p>
            <h3>4. Approximate Location Only</h3>
            <p style={{ marginBottom: 0 }}>
              Donor map pins use approximate locality coordinates (e.g., neighbourhood centroid)
              rather than residential street addresses.
            </p>
          </div>

          <MedicalDisclaimer />
        </div>
      </section>
    </div>
  );
}
