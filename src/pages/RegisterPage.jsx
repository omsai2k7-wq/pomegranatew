import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import {
  ALL_BLOOD_GROUPS_WITH_RARE,
  CITIES,
  ROLE_DASHBOARD_PATHS,
  ROLES,
} from '../utils/constants.js';
import { useStore } from '../context/StoreContext.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

const REGISTERABLE_ROLES = [
  { value: ROLES.DONOR, label: 'Voluntary Blood Donor' },
  { value: ROLES.PATIENT, label: 'Patient / Family Requester' },
  { value: ROLES.BLOOD_BANK, label: 'Blood Bank Centre' },
  { value: ROLES.HOSPITAL, label: 'Hospital / Desk Coordinator' },
  { value: ROLES.VOLUNTEER, label: 'Community Volunteer' },
];

export function RegisterPage() {
  const { register, addToast } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: ROLES.DONOR,
    name: '',
    organizationName: '',
    email: '',
    phone: '',
    password: '',
    age: '24',
    gender: '',
    bloodGroup: 'O+',
    city: 'Bengaluru',
    area: '',
    postalCode: '',
    available: true,
    lastDonationDate: '',
    preferredContactMethod: 'In-App & Phone',
    consentToContact: true,
    focusArea: 'Hospital Attendant & Donor Guidance',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!/^[+\d\s-]{10,16}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid 10+ digit phone number.';
    }
    if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (!form.area.trim()) next.area = 'Area / locality is required.';

    if (form.role === ROLES.DONOR) {
      const ageNum = Number(form.age);
      if (!ageNum || ageNum < 18 || ageNum > 65) {
        next.age = 'Donors must be aged 18–65.';
      }
      if (!form.postalCode.trim()) next.postalCode = 'Postal code is required.';
      if (!form.consentToContact) {
        next.consentToContact = 'Please confirm contact consent or adjust your preference.';
      }
    }
    if ([ROLES.BLOOD_BANK, ROLES.HOSPITAL].includes(form.role) && !form.organizationName.trim()) {
      next.organizationName = 'Organization name is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register(form);
      addToast('Account Created', `Welcome to Pomegranate, ${user.name}!`);
      navigate(ROLE_DASHBOARD_PATHS[user.role] || '/', { replace: true });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="card">
          <div className="pom-split-row" style={{ marginBottom: '0.75rem' }}>
            <div style={{ flex: '1 1 280px', minWidth: 0 }}>
              <span className="section-kicker">Join Pomegranate</span>
              <h1 style={{ marginBottom: '0.35rem' }}>Create Your Account</h1>
              <p className="text-muted" style={{ marginBottom: 0 }}>
                Create an account to access Smart Donor Matching, your Digital Donor ID with QR code,
                and live emergency coordination tools.
              </p>
            </div>
            <PomegranatePhoto variant="banner" alt="Pomegranate community donor network" />
          </div>

          {submitError && (
            <div className="alert alert--danger" role="alert" style={{ marginBottom: '1rem' }}>
              <div>{submitError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-role">
                Account Role <span className="form-required">*</span>
              </label>
              <select
                id="reg-role"
                className="form-control"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              >
                {REGISTERABLE_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-name">
                  Full Name <span className="form-required">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className={`form-control ${errors.name ? 'form-control--error' : ''}`}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              {[ROLES.BLOOD_BANK, ROLES.HOSPITAL].includes(form.role) && (
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-org">
                    Organization / Facility Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    className={`form-control ${errors.organizationName ? 'form-control--error' : ''}`}
                    value={form.organizationName}
                    onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))}
                  />
                  {errors.organizationName && <span className="form-error">{errors.organizationName}</span>}
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">
                  Email Address <span className="form-required">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control ${errors.email ? 'form-control--error' : ''}`}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">
                  Phone Number <span className="form-required">*</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  placeholder="+91 90000 12345"
                  className={`form-control ${errors.phone ? 'form-control--error' : ''}`}
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-pass">
                  Password (min 8 chars) <span className="form-required">*</span>
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  className={`form-control ${errors.password ? 'form-control--error' : ''}`}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-city">
                  City <span className="form-required">*</span>
                </label>
                <select
                  id="reg-city"
                  className="form-control"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-area">
                  Area / Locality <span className="form-required">*</span>
                </label>
                <input
                  id="reg-area"
                  type="text"
                  placeholder="e.g. Indiranagar"
                  className={`form-control ${errors.area ? 'form-control--error' : ''}`}
                  value={form.area}
                  onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                />
                {errors.area && <span className="form-error">{errors.area}</span>}
              </div>

              {form.role === ROLES.DONOR && (
                <>
                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-age">
                      Age (18–65) <span className="form-required">*</span>
                    </label>
                    <input
                      id="reg-age"
                      type="number"
                      min={18}
                      max={65}
                      className={`form-control ${errors.age ? 'form-control--error' : ''}`}
                      value={form.age}
                      onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                    />
                    {errors.age && <span className="form-error">{errors.age}</span>}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-gender">Gender (Optional)</label>
                    <select
                      id="reg-gender"
                      className="form-control"
                      value={form.gender}
                      onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                    >
                      <option value="">Prefer not to say</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-bg">
                      Blood Group <span className="form-required">*</span>
                    </label>
                    <select
                      id="reg-bg"
                      className="form-control"
                      value={form.bloodGroup}
                      onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    >
                      {ALL_BLOOD_GROUPS_WITH_RARE.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-pin">
                      Postal Code <span className="form-required">*</span>
                    </label>
                    <input
                      id="reg-pin"
                      type="text"
                      placeholder="560038"
                      className={`form-control ${errors.postalCode ? 'form-control--error' : ''}`}
                      value={form.postalCode}
                      onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))}
                    />
                    {errors.postalCode && <span className="form-error">{errors.postalCode}</span>}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-last-don">
                      Last Donation Date (Optional)
                    </label>
                    <input
                      id="reg-last-don"
                      type="date"
                      className="form-control"
                      value={form.lastDonationDate}
                      onChange={(e) => setForm((p) => ({ ...p, lastDonationDate: e.target.value }))}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-pref">
                      Preferred Contact Method
                    </label>
                    <select
                      id="reg-pref"
                      className="form-control"
                      value={form.preferredContactMethod}
                      onChange={(e) => setForm((p) => ({ ...p, preferredContactMethod: e.target.value }))}
                    >
                      <option value="In-App & Phone">In-App &amp; Phone</option>
                      <option value="In-App Notification">In-App Notification</option>
                      <option value="Phone">Phone</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>

                  <div className="form-field form-field--full">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={form.available}
                        onChange={(e) => setForm((p) => ({ ...p, available: e.target.checked }))}
                      />
                      <span>Mark me as currently available for discovery alerts</span>
                    </label>
                  </div>

                  <div className="form-field form-field--full">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={form.consentToContact}
                        onChange={(e) => setForm((p) => ({ ...p, consentToContact: e.target.checked }))}
                      />
                      <span>
                        <strong>Consent to be Contacted:</strong> Allow Pomegranate to match my
                        approximate locality and reveal my contact details ONLY after I accept a
                        specific request.
                      </span>
                    </label>
                    {errors.consentToContact && <span className="form-error">{errors.consentToContact}</span>}
                  </div>
                </>
              )}
            </div>

            <MedicalDisclaimer compact className="mb-4" />

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn--primary btn--lg" disabled={submitting}>
                <UserPlus size={17} /> {submitting ? 'Creating Account…' : 'Register Account'}
              </button>
              <Link to="/login" className="btn btn--ghost">
                Already registered? Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
