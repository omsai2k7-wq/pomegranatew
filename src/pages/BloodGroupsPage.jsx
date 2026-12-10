import React from 'react';
import { Link } from 'react-router-dom';
import { AlertOctagon } from 'lucide-react';
import { BLOOD_GROUP_CARDS } from '../data/bloodGroupInfo.js';
import { BloodGroupBadge } from '../components/StatusBadge.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function BloodGroupsPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Educational Reference</span>
            <h1>Blood Groups &amp; Phenotype Guide</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              Overview of ABO/Rh groups and the rare Bombay phenotype (hh). Preliminary discovery
              information only—all clinical crossmatching is performed by licensed hospital labs.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <MedicalDisclaimer />

          <div className="alert alert--danger" role="alert">
            <AlertOctagon size={20} className="alert__icon" />
            <div>
              <strong>Bombay Phenotype (hh / Oh) Safety Alert:</strong> Bombay (hh) is{' '}
              <strong>NOT</strong> ordinary group O. Individuals with hh carry anti-H antibodies, so
              ordinary O-negative or O-positive red cells cause severe transfusion reactions. Specialist
              immunohematology confirmation is required.
            </div>
          </div>

          <div className="grid-3">
            {BLOOD_GROUP_CARDS.map((card) => (
              <div
                key={card.group}
                className={`card ${card.isBombay ? 'card--blush' : ''}`}
                style={card.isBombay ? { gridColumn: '1 / -1' } : undefined}
              >
                <div className="card__header">
                  <h3 style={{ margin: 0 }}>{card.title}</h3>
                  <BloodGroupBadge bloodGroup={card.group} />
                </div>
                <p style={{ fontSize: '0.88rem' }}>
                  <strong>Antigens:</strong> {card.antigenSummary}
                </p>
                <p style={{ fontSize: '0.88rem' }}>
                  <strong>Rarity:</strong> {card.rarity}
                </p>
                <p style={{ fontSize: '0.88rem' }}>
                  <strong>Preliminary Donate To:</strong> {card.preliminaryDonateTo.join(', ')}
                </p>
                <p style={{ fontSize: '0.88rem' }}>
                  <strong>Preliminary Receive From:</strong> {card.preliminaryReceiveFrom.join(', ')}
                </p>
                <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 0 }}>
                  {card.note}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/rare-network" className="btn btn--primary">Visit Rare Blood Group Network</Link>
            <Link to="/find-donors" className="btn btn--secondary">Search Registered Donors</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
