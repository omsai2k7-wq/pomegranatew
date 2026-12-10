import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Compass, Users } from 'lucide-react';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';
import { NameStory } from '../components/NameStory.jsx';

export function AboutPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">About Pomegranate</span>
            <h1>Every Drop Carries Hope.</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              Pomegranate is a community-powered emergency blood donor discovery and assistance
              coordination platform built to replace chaotic appeals with calm, transparent care.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="Split-open pomegranate with ruby seeds" />
        </div>
      </section>

      <NameStory />

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="card card--soft">
            <h3>Design Thinking Principles</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>Calm under urgency:</strong> Clear workflows instead of visual panic.</li>
              <li><strong>Explainable matching:</strong> Every discovery score explains its weights transparently.</li>
              <li><strong>Consent before contact:</strong> Donors share details only when they opt to accept.</li>
              <li><strong>Clinical humility:</strong> Software coordinates people; medical professionals decide eligibility and compatibility.</li>
            </ul>
          </div>

          <div className="grid-4">
            {[
              { icon: ShieldCheck, title: 'Privacy-First', text: 'Zero public phone numbers on community boards.' },
              { icon: Heart, title: 'Safe Donor Spacing', text: '90-day resting guidance protects regular volunteers.' },
              { icon: Compass, title: 'Backup Pathways', text: 'Automatic blood bank & volunteer fallback when donors are scarce.' },
              { icon: Users, title: 'Dedicated Role Portals', text: 'Tailored tools for Donors, Patients & Families, Blood Banks, Hospitals, and Volunteers.' },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="card">
                  <div className="kpi-card__icon" style={{ marginBottom: '0.75rem' }}>
                    <Icon size={20} />
                  </div>
                  <h3>{pillar.title}</h3>
                  <p className="text-muted" style={{ marginBottom: 0, fontSize: '0.9rem' }}>
                    {pillar.text}
                  </p>
                </div>
              );
            })}
          </div>

          <MedicalDisclaimer />

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/how-it-works" className="btn btn--primary">Explore How It Works</Link>
            <Link to="/register" className="btn btn--secondary">Register an Account</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
