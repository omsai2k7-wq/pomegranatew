import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PomegranateMark } from '../components/BrandLogo.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';
import { MedicalDisclaimer, Emergency112Notice } from '../components/MedicalDisclaimer.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { BLOOD_GROUP_CARDS } from '../data/bloodGroupInfo.js';
import { useStore } from '../context/StoreContext.jsx';

export function HomePage() {
  const { store } = useStore();
  const [selectedGroup, setSelectedGroup] = useState(BLOOD_GROUP_CARDS[0]);
  const [openFaqId, setOpenFaqId] = useState(store.faqs?.[0]?.id || null);

  const stats = useMemo(() => {
    const donors = store.donors || [];
    const requests = store.bloodRequests || [];
    const donations = store.donations || [];
    const volunteers = store.volunteers || [];
    return {
      totalDonors: donors.length,
      readyDonors: donors.filter((d) => d.available && d.consentToContact).length,
      coordinated: requests.filter((r) =>
        ['Responses Received', 'Assistance Coordinated', 'Fulfilled'].includes(r.status)
      ).length,
      donations: donations.length,
      activeVolunteers: volunteers.filter((v) => v.available).length,
    };
  }, [store]);

  const activeBoardPreview = useMemo(
    () =>
      (store.bloodRequests || [])
        .filter((r) => !['Cancelled', 'Expired'].includes(r.status))
        .slice(0, 4),
    [store.bloodRequests]
  );

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow">
                <PomegranateMark size={18} />
                <span>Pomegranate · Connecting Donors. Saving Lives.</span>
              </div>
              <h1 className="hero-title">
                Every Drop <span>Carries Hope.</span>
              </h1>
              <p className="hero-lead">
                A calm, community-powered emergency blood donor discovery and assistance coordination
                platform connecting voluntary donors, families, blood banks, hospitals, and
                volunteers—with privacy and medical safety built in.
              </p>

              <div className="hero-actions">
                <Link to="/find-donors" className="btn btn--primary btn--lg">
                  <Search size={18} /> Find a Donor
                </Link>
                <Link to="/register" className="btn btn--secondary btn--lg">
                  <UserPlus size={18} /> Become a Donor
                </Link>
                <Link to="/emergency-assistance" className="btn btn--ghost btn--lg">
                  Emergency SOS <ArrowRight size={17} />
                </Link>
              </div>

              <div className="trust-row">
                <span className="trust-item">
                  <ShieldCheck size={16} color="#477A55" /> Consent-first contact privacy
                </span>
                <span className="trust-item">
                  <Sparkles size={16} color="#B51F36" /> Explainable Discovery Score
                </span>
                <span className="trust-item">
                  <CheckCircle2 size={16} color="#477A55" /> Licensed Hospital &amp; Blood Centre Directory
                </span>
              </div>
            </div>

            <div className="hero-visual-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
              <PomegranatePhoto
                variant="hero"
                eager
                float
                alt="Split-open pomegranate with glistening ruby seeds and a falling drop representing Pomegranate blood donor care"
                sizes="(max-width: 640px) 260px, 350px"
              />
              <span
                className="badge badge--neutral"
                style={{ background: '#FFF9F5', borderColor: 'var(--color-blush-strong)', color: 'var(--color-primary-dark)' }}
              >
                Connecting Donors. Saving Lives.
              </span>
            </div>
          </div>

          <div className="hero-stats-strip" aria-label="Live platform statistics">
            <div className="stat-tile">
              <div className="stat-tile__value">{stats.totalDonors}</div>
              <div className="stat-tile__label">Registered Voluntary Donors ({stats.readyDonors} ready now)</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile__value">{stats.coordinated}</div>
              <div className="stat-tile__label">Coordinated &amp; Fulfilled Requests</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile__value">{stats.donations}</div>
              <div className="stat-tile__label">Recorded Community Donations</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile__value">{stats.activeVolunteers}</div>
              <div className="stat-tile__label">Active City Volunteers</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How Pomegranate Works */}
      <section className="section section--surface">
        <div className="container">
          <div className="section-header">
            <div style={{ maxWidth: 680 }}>
              <span className="section-kicker">How Pomegranate Works</span>
              <h2>Structured coordination instead of frantic phone trees</h2>
              <p className="text-muted" style={{ marginBottom: 0 }}>
                Every step respects donor privacy, transparent scoring, and clinical decision boundaries.
              </p>
            </div>
          </div>
          <div className="grid-4">
            {[
              { step: '01', title: 'Submit Calm Request', desc: 'Patient or hospital enters blood group, units, hospital location, and required-by time with duplicate checks.' },
              { step: '02', title: 'Explainable Discovery', desc: 'Pomegranate ranks consented, rested donors using transparent weighted factors—never claiming medical compatibility.' },
              { step: '03', title: 'Consent-Gated Response', desc: 'Matching donors accept or decline in-app. Contact details unlock only after explicit donor consent.' },
              { step: '04', title: 'Hospital & Backup Flow', desc: 'Track multi-donor unit progress live, or trigger backup blood bank and volunteer support immediately.' },
            ].map((item) => (
              <div key={item.step} className="card card--interactive">
                <span className="badge badge--blood mono">{item.step}</span>
                <h3 style={{ marginTop: '0.85rem' }}>{item.title}</h3>
                <p className="text-muted" style={{ marginBottom: 0, fontSize: '0.9rem' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why Every Drop Matters */}
      <section className="section">
        <div className="container">
          <div className="split-panel">
            <div className="card card--blush" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div className="pom-split-row">
                <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                  <span className="section-kicker">Why Every Drop Matters</span>
                  <h2>Seeded community care, not emergency panic</h2>
                  <p>
                    Just as a pomegranate holds hundreds of ruby seeds protected inside one vessel,
                    reliable blood readiness depends on everyday citizens, hospitals, blood centres,
                    and student volunteers working together calmly.
                  </p>
                  <p className="text-muted" style={{ marginBottom: '1.25rem' }}>
                    Pomegranate helps families avoid unverified social-media forwards while preserving
                    strict clinical boundaries: licensed blood centres perform all screening and crossmatching.
                  </p>
                  <Link to="/about" className="btn btn--primary btn--sm">
                    Read Our Mission <ArrowRight size={15} />
                  </Link>
                </div>
                <div style={{ flex: '0 0 auto', marginInline: 'auto' }}>
                  <PomegranatePhoto
                    variant="section"
                    alt="Split-open pomegranate showing ruby seeds protected inside one vessel"
                    sizes="(max-width: 640px) 180px, 240px"
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <MedicalDisclaimer />
              <div className="grid-2">
                <div className="card">
                  <h3>Consent-Protected Privacy</h3>
                  <p className="text-muted" style={{ marginBottom: 0, fontSize: '0.9rem' }}>
                    Public emergency boards display only Request ID, blood group, city, urgency,
                    units, and status—never names or phone numbers.
                  </p>
                </div>
                <div className="card">
                  <h3>Rare Phenotype Guardrails</h3>
                  <p className="text-muted" style={{ marginBottom: 0, fontSize: '0.9rem' }}>
                    Special handling for rare types like Bombay (hh), ensuring ordinary group O is
                    never suggested as compatible.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Emergency Blood Assistance */}
      <section className="section section--surface">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Emergency Blood Assistance</span>
            <h2>Public Community Emergency Board</h2>
            <p className="text-muted">
              Anonymized live request snapshot across cities. Personal identities and phone numbers
              are strictly omitted.
            </p>
          </div>
          <Emergency112Notice />

          <div className="grid-2" style={{ marginTop: '1.25rem' }}>
            {activeBoardPreview.map((req) => (
              <div key={req.id} className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                    <BloodGroupBadge bloodGroup={req.bloodGroup} />
                    <UrgencyBadge urgency={req.urgency} />
                  </div>
                  <RequestStatusBadge status={req.status} />
                </div>
                <div className="text-muted" style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>
                  City: <strong>{req.city}</strong> · Units Needed: <strong>{req.unitsRequired}</strong>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/emergency-assistance" className="btn btn--primary">
              <AlertTriangle size={16} /> Open Emergency SOS &amp; Full Board
            </Link>
            <Link to="/rare-network" className="btn btn--secondary">
              Explore Rare Blood Network (hh)
            </Link>
          </div>
        </div>
      </section>

      {/* 5. How to Become a Donor */}
      <section className="section">
        <div className="container">
          <div className="card" style={{ background: 'linear-gradient(135deg, #78172B 0%, #B51F36 100%)', color: '#FFFFFF', border: 'none' }}>
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
                  Voluntary Donor Readiness
                </span>
                <h2 style={{ color: '#FFFFFF', marginTop: '0.75rem' }}>
                  Become a verified Pomegranate community donor
                </h2>
                <p style={{ color: '#F8E6E8', marginBottom: '1rem' }}>
                  Register your blood group, city, approximate locality, and preferred contact
                  method. Earn milestone badges safely—our conservative 90-day resting guidance
                  prevents alert fatigue and protects donor wellbeing.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link to="/register" className="btn" style={{ background: '#FFF9F5', color: '#78172B' }}>
                    <HeartHandshake size={17} /> Become a Donor
                  </Link>
                  <Link to="/awareness" className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
                    Read Eligibility Guide
                  </Link>
                </div>
              </div>
              <div className="card" style={{ color: 'var(--color-text)' }}>
                <h3>What You Receive as a Donor</h3>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <li>Digital Donor ID Card with scannable QR code</li>
                  <li>Consent-gated matching alerts only when ready</li>
                  <li>Donation history log &amp; medical spacing reminder</li>
                  <li>Milestone badges: First Step through Regular Donor</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Blood Groups */}
      <section className="section section--surface">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Featured Blood Groups</span>
            <h2>Preliminary ABO/Rh &amp; Rare Phenotype Guide</h2>
            <p className="text-muted">
              Select any blood group below to view preliminary discovery insights. Clinical crossmatching
              remains mandatory before any transfusion.
            </p>
          </div>
          <div className="split-panel">
            <div className="blood-chip-grid" role="tablist" aria-label="Blood groups">
              {BLOOD_GROUP_CARDS.map((bg) => (
                <button
                  key={bg.group}
                  type="button"
                  role="tab"
                  aria-selected={selectedGroup.group === bg.group}
                  className={`blood-chip ${selectedGroup.group === bg.group ? 'blood-chip--active' : ''}`}
                  onClick={() => setSelectedGroup(bg)}
                >
                  <div className="blood-chip__type">{bg.group}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 2 }}>
                    {bg.rarity.split('(')[0].trim()}
                  </div>
                </button>
              ))}
            </div>

            <div className={`card ${selectedGroup.isBombay ? 'card--blush' : ''}`}>
              <div className="card__header">
                <h3>{selectedGroup.title}</h3>
                <BloodGroupBadge bloodGroup={selectedGroup.group} />
              </div>
              <p><strong>Antigen Profile:</strong> {selectedGroup.antigenSummary}</p>
              <p><strong>Estimated Frequency:</strong> {selectedGroup.rarity}</p>
              <p>
                <strong>Preliminary Red-Cell Discovery (To):</strong>{' '}
                {selectedGroup.preliminaryDonateTo.join(', ')}
              </p>
              <p>
                <strong>Preliminary Red-Cell Discovery (From):</strong>{' '}
                {selectedGroup.preliminaryReceiveFrom.join(', ')}
              </p>
              <div className={`alert ${selectedGroup.isBombay ? 'alert--danger' : 'alert--info'}`}>
                <div>{selectedGroup.note}</div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <Link to="/blood-groups" className="btn btn--secondary btn--sm">
                  Full Blood Group Reference
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Community Impact & Stories */}
      <section className="section">
        <div className="container">
          <div className="section-header pom-split-row" style={{ maxWidth: '100%' }}>
            <div>
              <span className="section-kicker">Community Impact &amp; Stories</span>
              <h2>Donor &amp; Family Coordination Experiences</h2>
            </div>
            <PomegranatePhoto variant="arils" alt="" />
          </div>

          <div className="grid-3">
            {(store.successStories || []).slice(0, 3).map((story) => (
              <div key={story.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem' }}>
                  <BloodGroupBadge bloodGroup={story.bloodGroup} />
                  <span className="badge badge--neutral">{story.city}</span>
                </div>
                <h3>{story.title}</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  {story.summary}
                </p>
                <blockquote style={{ margin: '0.75rem 0 0', paddingLeft: '0.75rem', borderLeft: '3px solid var(--color-primary)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                  “{story.quote}” — {story.donorAlias}, {story.city}
                </blockquote>
              </div>
            ))}
          </div>
          {(store.successStories || []).length === 0 && (
            <div className="empty-state">
              No community stories posted yet. Submit feedback or coordinate requests to build impact history.
            </div>
          )}
        </div>
      </section>

      {/* 8. FAQ Section (from FAQ dataset) */}
      <section className="section section--surface">
        <div className="container" style={{ maxWidth: 920 }}>
          <div className="section-header section-header--center">
            <span className="section-kicker">Frequently Asked Questions</span>
            <h2>Safety, Privacy &amp; Coordination Answers</h2>
          </div>

          <div className="faq-list">
            {(store.faqs || []).slice(0, 5).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && <div className="faq-body">{faq.answer}</div>}
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/faqs" className="btn btn--secondary">
              View All {store.faqs?.length || 10} FAQs
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="section">
        <div className="container">
          <div className="card card--blush" style={{ padding: '2.5rem 1.75rem' }}>
            <div className="pom-split-row">
              <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                <h2>Ready to support life-saving community care?</h2>
                <p className="text-muted" style={{ maxWidth: '54ch' }}>
                  Register as a voluntary donor, coordinate urgent blood assistance for your family
                  or hospital, or search consenting donors across Indian cities.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link to="/register" className="btn btn--primary btn--lg">
                    Create Account
                  </Link>
                  <Link to="/find-donors" className="btn btn--secondary btn--lg">
                    Smart Donor Discovery
                  </Link>
                  <Link to="/login" className="btn btn--ghost btn--lg">
                    Sign In
                  </Link>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', flex: '0 0 auto' }}>
                <PomegranatePhoto
                  variant="cta"
                  glow="blush"
                  alt="Pomegranate community blood donation care"
                  sizes="(max-width: 640px) 180px, 240px"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
