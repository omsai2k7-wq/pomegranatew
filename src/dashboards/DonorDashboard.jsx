import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Droplet,
  FileCheck2,
  QrCode,
  Shield,
  User,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { donorService, notificationService, requestService } from '../services/index.js';
import { ACHIEVEMENT_TIERS, CITIES, CONSERVATIVE_DONATION_INTERVAL_DAYS } from '../utils/constants.js';
import { daysBetween, formatDateShort, formatDateTime, isWithinRecentDonationWindow } from '../utils/date.js';
import { DigitalDonorIdCard } from '../components/DigitalDonorIdCard.jsx';
import { BloodGroupBadge, RequestStatusBadge, UrgencyBadge } from '../components/StatusBadge.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function DonorDashboard() {
  const { store, currentUser, userNotifications, unreadCount, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('overview');

  const donor = useMemo(
    () => (store.donors || []).find((d) => d.id === currentUser?.linkedEntityId) || store.donors?.[0],
    [store.donors, currentUser]
  );

  const [profileForm, setProfileForm] = useState({
    city: donor?.city || 'Bengaluru',
    area: donor?.area || '',
    postalCode: donor?.postalCode || '',
    phone: donor?.phone || '',
    preferredContactMethod: donor?.preferredContactMethod || 'In-App & Phone',
    consentToContact: donor?.consentToContact ?? true,
    privacyShowApproximateArea: donor?.privacyShowApproximateArea ?? true,
  });

  const [donationForm, setDonationForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    bloodBankId: store.bloodBanks?.[0]?.id || 'BB-001',
    units: 1,
    note: 'Voluntary community blood donation',
  });

  const donorDonations = useMemo(
    () => (store.donations || []).filter((dn) => dn.donorId === donor?.id),
    [store.donations, donor]
  );

  const donorAchievements = useMemo(
    () => (store.achievements || []).filter((a) => a.donorId === donor?.id),
    [store.achievements, donor]
  );

  const matchingRequests = useMemo(() => {
    if (!donor) return [];
    return (store.bloodRequests || []).filter((req) => {
      if (['Fulfilled', 'Cancelled', 'Expired'].includes(req.status)) return false;
      if (req.bloodGroup === 'Bombay (hh)') return donor.bloodGroup === 'Bombay (hh)';
      return req.city === donor.city || req.bloodGroup === donor.bloodGroup;
    });
  }, [store.bloodRequests, donor]);

  if (!donor) {
    return (
      <DashboardLayout title="Donor Dashboard" activeTab="overview" onSelectTab={setActiveTab} navItems={[]}>
        <EmptyState title="Donor profile not linked" />
      </DashboardLayout>
    );
  }

  const restingWindow = isWithinRecentDonationWindow(donor.lastDonationDate);
  const daysSince = donor.lastDonationDate ? daysBetween(donor.lastDonationDate, new Date().toISOString()) : null;
  const daysRemaining = restingWindow ? Math.max(0, CONSERVATIVE_DONATION_INTERVAL_DAYS - daysSince) : 0;

  const navItems = [
    { id: 'overview', label: 'Overview & Requests', icon: Droplet, badge: matchingRequests.length },
    { id: 'history', label: 'Donations & Certificates', icon: Calendar },
    { id: 'badges', label: 'Achievements & Care', icon: Award },
    { id: 'donor-id', label: 'Digital Donor ID & QR', icon: QrCode },
    { id: 'profile', label: 'Profile & Privacy', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const handleToggleAvailability = async () => {
    try {
      await donorService.toggleAvailability(donor.id, !donor.available);
      addToast(
        !donor.available ? 'Marked Available' : 'Marked Unavailable',
        !donor.available
          ? 'Your profile can appear in discovery alerts when outside resting windows.'
          : 'You are paused from discovery alerts.'
      );
    } catch (err) {
      addToast('Update failed', err.message, 'error');
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await requestService.respondAsDonor(requestId, status);
      addToast(
        status === 'accepted' ? 'Request Accepted' : 'Request Declined',
        status === 'accepted'
          ? `Contact details unlocked for coordination on ${requestId}.`
          : `Logged decline for ${requestId}.`
      );
    } catch (err) {
      addToast('Action not allowed', err.message, 'warning');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await donorService.updateDonorProfile(donor.id, profileForm);
      addToast('Profile & Privacy Saved', 'Updated donor details and consent preferences.');
    } catch (err) {
      addToast('Save failed', err.message, 'error');
    }
  };

  const handleRecordDonation = async (e) => {
    e.preventDefault();
    try {
      const bank = (store.bloodBanks || []).find((b) => b.id === donationForm.bloodBankId);
      await donorService.recordDonation({
        donorId: donor.id,
        bloodBankId: donationForm.bloodBankId,
        city: bank?.city || donor.city,
        date: new Date(donationForm.date).toISOString(),
        units: Number(donationForm.units || 1),
        note: donationForm.note,
      });
      addToast('Donation Recorded', 'Your history, rest window, and achievements updated.');
    } catch (err) {
      addToast('Error recording donation', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title={`Donor Hub · ${donor.name}`}
      subtitle={`${donor.id} · ${donor.bloodGroup} · ${donor.area}, ${donor.city}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {/* Top KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Availability Status</div>
            <div className="kpi-card__value" style={{ fontSize: '1.25rem', marginTop: 4 }}>
              {donor.available ? 'Available' : 'Paused'}
            </div>
            <button
              type="button"
              className={`btn btn--sm ${donor.available ? 'btn--secondary' : 'btn--success'}`}
              style={{ marginTop: 8 }}
              onClick={handleToggleAvailability}
            >
              {donor.available ? 'Pause Alerts' : 'Mark Available'}
            </button>
          </div>
          <div className={`kpi-card__icon ${donor.available ? 'kpi-card__icon--success' : ''}`}>
            <User size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Recorded Donations</div>
            <div className="kpi-card__value">{donorDonations.length}</div>
            <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 4 }}>
              Last: {donor.lastDonationDate ? formatDateShort(donor.lastDonationDate) : 'None yet'}
            </div>
          </div>
          <div className="kpi-card__icon">
            <Droplet size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Safe Rest Guidance (90d)</div>
            <div className="kpi-card__value" style={{ fontSize: '1.25rem', marginTop: 4 }}>
              {restingWindow ? `${daysRemaining}d left` : 'Outside Window'}
            </div>
            <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
              Medical officer confirms eligibility
            </div>
          </div>
          <div className="kpi-card__icon kpi-card__icon--success">
            <Calendar size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-card__label">Badges Unlocked</div>
            <div className="kpi-card__value">
              {donorAchievements.length} / {ACHIEVEMENT_TIERS.length}
            </div>
            <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 4 }}>
              Derived live from donation history
            </div>
          </div>
          <div className="kpi-card__icon">
            <Award size={20} />
          </div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Matching &amp; Nearby Requests ({matchingRequests.length})</h2>
                <p className="card__subtitle">
                  Accepting a request unlocks your contact details for that coordination team only.
                </p>
              </div>
              <BloodGroupBadge bloodGroup={donor.bloodGroup} />
            </div>

            {matchingRequests.length === 0 ? (
              <EmptyState title="No active requests in your city or group right now" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {matchingRequests.map((req) => {
                  const myResp = (req.donorResponses || []).find((r) => r.donorId === donor.id);
                  return (
                    <div key={req.id} className="card card--soft" style={{ padding: '1.1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span className="mono" style={{ fontWeight: 700 }}>{req.id}</span>
                          <BloodGroupBadge bloodGroup={req.bloodGroup} />
                          <UrgencyBadge urgency={req.urgency} />
                          <RequestStatusBadge status={req.status} />
                        </div>
                        <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                          Required by: {formatDateShort(req.requiredBy)}
                        </span>
                      </div>

                      <div style={{ marginTop: '0.55rem', fontSize: '0.9rem' }}>
                        <strong>{req.hospitalName}</strong> · {req.area}, {req.city} ·{' '}
                        <strong>{req.unitsRequired} unit(s)</strong>
                      </div>
                      {req.notes && (
                        <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                          {req.notes}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
                        {myResp?.status === 'accepted' ? (
                          <span className="badge badge--fulfilled">
                            <CheckCircle2 size={14} /> Accepted · Contact Shared With Requester/Hospital
                          </span>
                        ) : myResp?.status === 'declined' ? (
                          <span className="badge badge--cancelled">
                            <XCircle size={14} /> Declined
                          </span>
                        ) : null}

                        <button
                          type="button"
                          className="btn btn--success btn--sm"
                          disabled={myResp?.status === 'accepted'}
                          onClick={() => handleRespond(req.id, 'accepted')}
                        >
                          <CheckCircle2 size={14} /> Accept &amp; Consent
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          disabled={myResp?.status === 'declined'}
                          onClick={() => handleRespond(req.id, 'declined')}
                        >
                          <XCircle size={14} /> Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="split-panel">
          <div className="card">
            <h2 className="card__title">Record a Donation</h2>
            <p className="card__subtitle" style={{ marginBottom: '1rem' }}>
              Keep your log accurate so safe 90-day resting reminders stay up to date.
            </p>
            <form onSubmit={handleRecordDonation}>
              <div className="form-field">
                <label className="form-label" htmlFor="don-date">Donation Date</label>
                <input
                  id="don-date"
                  type="date"
                  className="form-control"
                  value={donationForm.date}
                  onChange={(e) => setDonationForm((p) => ({ ...p, date: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="don-bank">Blood Bank Centre</label>
                <select
                  id="don-bank"
                  className="form-control"
                  value={donationForm.bloodBankId}
                  onChange={(e) => setDonationForm((p) => ({ ...p, bloodBankId: e.target.value }))}
                >
                  {(store.bloodBanks || []).map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="don-note">Note</label>
                <input
                  id="don-note"
                  type="text"
                  className="form-control"
                  value={donationForm.note}
                  onChange={(e) => setDonationForm((p) => ({ ...p, note: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn--primary">
                Add Donation Record
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card__header">
              <h2 className="card__title">Donation History &amp; Participation Certificates</h2>
              <PomegranatePhoto variant="spot" alt="" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
              {donorDonations.length === 0 ? (
                <EmptyState title="No donations recorded yet" />
              ) : (
                donorDonations.map((dn) => (
                  <div key={dn.id} className="card card--soft" style={{ padding: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <strong>
                        <span className="mono">{dn.id}</span> · {formatDateShort(dn.date)}
                      </strong>
                      <span className="badge badge--fulfilled">
                        <FileCheck2 size={13} /> {dn.certificateCode}
                      </span>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                      {dn.city} · {dn.units} unit ({dn.bloodGroup}) · {dn.note}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 4 }}>
                      Next general-guidance rest window ends: {formatDateShort(dn.nextEligibleDate)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'badges' && (
        <div className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Community Achievements &amp; Safe Spacing</h2>
              <p className="card__subtitle">
                Derived from your {donorDonations.length} recorded donation(s). Never donate more
                frequently than medically permitted by licensed blood bank physicians.
              </p>
            </div>
          </div>
          <div className="achievement-grid">
            {ACHIEVEMENT_TIERS.map((tier) => {
              const unlocked = donorDonations.length >= tier.minDonations;
              const match = donorAchievements.find((a) => a.badge === tier.key);
              return (
                <div
                  key={tier.key}
                  className={`achievement-card ${!unlocked ? 'achievement-card--locked' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Award size={20} color={unlocked ? '#B51F36' : '#77717A'} />
                    <span className={`badge ${unlocked ? 'badge--fulfilled' : 'badge--neutral'}`}>
                      {unlocked ? 'Unlocked' : `${tier.minDonations} needed`}
                    </span>
                  </div>
                  <h3 style={{ margin: 0 }}>{tier.key}</h3>
                  <p className="text-muted" style={{ fontSize: '0.83rem', marginBottom: 0 }}>
                    {tier.description}
                  </p>
                  {match && (
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Earned {formatDateShort(match.unlockedAt)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'donor-id' && (
        <div className="card">
          <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>Digital Donor ID &amp; QR Code</h2>
          <DigitalDonorIdCard donor={donor} />
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="card" style={{ maxWidth: 700 }}>
          <h2 className="card__title" style={{ marginBottom: '1rem' }}>Profile &amp; Privacy Settings</h2>
          <form onSubmit={handleSaveProfile}>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="dp-city">City</label>
                <select
                  id="dp-city"
                  className="form-control"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                >
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="dp-area">Area</label>
                <input
                  id="dp-area"
                  type="text"
                  className="form-control"
                  value={profileForm.area}
                  onChange={(e) => setProfileForm((p) => ({ ...p, area: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="dp-pin">Postal Code</label>
                <input
                  id="dp-pin"
                  type="text"
                  className="form-control"
                  value={profileForm.postalCode}
                  onChange={(e) => setProfileForm((p) => ({ ...p, postalCode: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="dp-pref">Preferred Contact</label>
                <select
                  id="dp-pref"
                  className="form-control"
                  value={profileForm.preferredContactMethod}
                  onChange={(e) => setProfileForm((p) => ({ ...p, preferredContactMethod: e.target.value }))}
                >
                  <option value="Phone & In-App">Phone &amp; In-App</option>
                  <option value="In-App Notification">In-App Notification</option>
                  <option value="Phone">Phone</option>
                  <option value="Email & In-App">Email &amp; In-App</option>
                </select>
              </div>
              <div className="form-field form-field--full">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={profileForm.consentToContact}
                    onChange={(e) => setProfileForm((p) => ({ ...p, consentToContact: e.target.checked }))}
                  />
                  <span>Consent to appear in discovery searches (contact stays hidden until I accept)</span>
                </label>
              </div>
              <div className="form-field form-field--full">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={profileForm.privacyShowApproximateArea}
                    onChange={(e) => setProfileForm((p) => ({ ...p, privacyShowApproximateArea: e.target.checked }))}
                  />
                  <span>Show approximate locality only on public maps</span>
                </label>
              </div>
            </div>
            <button type="submit" className="btn btn--primary">Save Privacy &amp; Profile</button>
          </form>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">My Notifications ({userNotifications.length})</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => notificationService.markAllAsRead(currentUser.id)}
              >
                Mark all read
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {userNotifications.map((n) => (
              <div
                key={n.id}
                className={`card card--soft ${!n.read ? 'notif-item--unread' : ''}`}
                style={{ padding: '0.9rem' }}
                onClick={() => !n.read && notificationService.markAsRead(n.id)}
                role="button"
                tabIndex={0}
              >
                <div style={{ fontWeight: 700 }}>{n.title}</div>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>{n.message}</div>
                <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                  {formatDateTime(n.createdAt)} {!n.read && '· Unread'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
