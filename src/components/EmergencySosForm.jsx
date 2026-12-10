import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import {
  ALL_BLOOD_GROUPS_WITH_RARE,
  CITIES,
  DEMO_PASSWORD,
  ROLES,
  URGENCY_LEVELS,
} from '../utils/constants.js';
import { useStore } from '../context/StoreContext.jsx';
import { requestService } from '../services/index.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { Emergency112Notice } from './MedicalDisclaimer.jsx';

export function EmergencySosForm({
  isEmergencySos = true,
  onCreated = null,
  compact = false,
}) {
  const { store, currentUser, login, addToast } = useStore();
  const defaultRequiredBy = new Date(Date.now() + 48 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  const [form, setForm] = useState({
    bloodGroup: 'O+',
    unitsRequired: 1,
    urgency: isEmergencySos ? 'Critical' : 'Urgent',
    hospitalName: store.hospitals?.[0]?.name || 'Manipal Hospital (Old Airport Road)',
    city: currentUser?.city || 'Bengaluru',
    area: 'Kodihalli',
    requiredBy: defaultRequiredBy,
    contactMethod: 'In-App & Phone',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [duplicates, setDuplicates] = useState([]);
  const [showDupModal, setShowDupModal] = useState(false);
  const [createdReq, setCreatedReq] = useState(null);

  const cityHospitals = (store.hospitals || []).filter((h) => h.city === form.city);

  const validate = () => {
    const next = {};
    if (!form.bloodGroup) next.bloodGroup = 'Select a blood group.';
    if (!form.unitsRequired || Number(form.unitsRequired) < 1 || Number(form.unitsRequired) > 10) {
      next.unitsRequired = 'Units must be between 1 and 10.';
    }
    if (!form.hospitalName.trim()) next.hospitalName = 'Hospital name is required.';
    if (!form.city) next.city = 'City is required.';
    if (!form.area.trim()) next.area = 'Location / area is required.';
    if (!form.requiredBy) next.requiredBy = 'Required-by date & time is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const executeCreate = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        unitsRequired: Number(form.unitsRequired),
        requiredBy: new Date(form.requiredBy).toISOString(),
        isEmergencySos,
      };
      const req = await requestService.createRequest(payload);
      setCreatedReq(req);
      setShowDupModal(false);
      setDuplicates([]);
      addToast(
        `${isEmergencySos ? 'Emergency SOS' : 'Blood Request'} Created (${req.id})`,
        `Tracking ${req.bloodGroup} (${req.unitsRequired} unit/s) in ${req.city}.`
      );
      onCreated?.(req);
    } catch (err) {
      addToast('Unable to submit request', err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!currentUser || ![ROLES.PATIENT, ROLES.HOSPITAL, ROLES.ADMIN].includes(currentUser.role)) {
      addToast(
        'Requester sign-in needed',
        'Please sign in or register as a Patient/Hospital to submit a tracked request.',
        'warning'
      );
      return;
    }

    const foundDups = await requestService.checkDuplicates({
      ...form,
      patientId: currentUser.linkedEntityId,
      requiredBy: new Date(form.requiredBy).toISOString(),
    });

    if (foundDups.length > 0) {
      setDuplicates(foundDups);
      setShowDupModal(true);
      return;
    }

    await executeCreate();
  };

  const handleQuickPatientSignIn = async () => {
    await login('patient@pomegranate.demo', DEMO_PASSWORD);
    addToast('Patient Workspace Active', 'Signed in as Meera Nair (patient@pomegranate.demo).');
  };

  return (
    <div className="card">
      <div className="card__header">
        <div>
          <h3 className="card__title">
            {isEmergencySos ? 'Calm Emergency SOS Request Form' : 'Create Tracked Blood Request'}
          </h3>
          <p className="card__subtitle">
            Creates a tracked request with automatic duplicate checks and explainable donor discovery.
          </p>
        </div>
        <span className="badge badge--blood">{form.bloodGroup}</span>
      </div>

      {!compact && <Emergency112Notice className="mb-4" />}

      {form.bloodGroup === 'Bombay (hh)' && (
        <div className="alert alert--danger" style={{ marginTop: '0.85rem' }}>
          <AlertCircle size={18} className="alert__icon" />
          <div>
            <strong>Bombay Phenotype (hh) Selected:</strong> Ordinary O blood must NEVER be
            requested or used as a substitute. Reference laboratory confirmation is mandatory.
          </div>
        </div>
      )}

      {(!currentUser || ![ROLES.PATIENT, ROLES.HOSPITAL, ROLES.ADMIN].includes(currentUser.role)) && (
        <div className="alert alert--warning" style={{ marginTop: '0.85rem' }}>
          <AlertCircle size={18} className="alert__icon" />
          <div style={{ flex: 1 }}>
            <strong>Sign in as Patient / Requester or Hospital</strong> to create and track an SOS
            request in your dashboard.
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={handleQuickPatientSignIn}>
                Quick Patient Sign-In
              </button>
              <Link to="/register" className="btn btn--secondary btn--sm">
                Register Requester
              </Link>
            </div>
          </div>
        </div>
      )}

      {createdReq && (
        <div className="alert alert--success" style={{ marginTop: '0.85rem' }}>
          <CheckCircle2 size={18} className="alert__icon" />
          <div>
            <strong>Request {createdReq.id} Logged ({createdReq.status})</strong>
            <div>
              {createdReq.bloodGroup} · {createdReq.unitsRequired} unit(s) · {createdReq.hospitalName},{' '}
              {createdReq.city}.
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="sos-bg">
              Blood Group <span className="form-required">*</span>
            </label>
            <select
              id="sos-bg"
              className={`form-control ${errors.bloodGroup ? 'form-control--error' : ''}`}
              value={form.bloodGroup}
              onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
            >
              {ALL_BLOOD_GROUPS_WITH_RARE.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            {errors.bloodGroup && <span className="form-error">{errors.bloodGroup}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-units">
              Units Needed <span className="form-required">*</span>
            </label>
            <input
              id="sos-units"
              type="number"
              min={1}
              max={10}
              className={`form-control ${errors.unitsRequired ? 'form-control--error' : ''}`}
              value={form.unitsRequired}
              onChange={(e) => setForm((p) => ({ ...p, unitsRequired: e.target.value }))}
            />
            {errors.unitsRequired && <span className="form-error">{errors.unitsRequired}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-city">
              City <span className="form-required">*</span>
            </label>
            <select
              id="sos-city"
              className="form-control"
              value={form.city}
              onChange={(e) => {
                const nextCity = e.target.value;
                const firstHosp = (store.hospitals || []).find((h) => h.city === nextCity);
                setForm((p) => ({
                  ...p,
                  city: nextCity,
                  hospitalName: firstHosp ? firstHosp.name : p.hospitalName,
                  area: firstHosp ? firstHosp.area : p.area,
                }));
              }}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-area">
              Hospital Area / Locality <span className="form-required">*</span>
            </label>
            <input
              id="sos-area"
              type="text"
              className={`form-control ${errors.area ? 'form-control--error' : ''}`}
              value={form.area}
              onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
            />
            {errors.area && <span className="form-error">{errors.area}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-hospital">
              Hospital Name <span className="form-required">*</span>
            </label>
            <input
              id="sos-hospital"
              type="text"
              list="sos-hospital-options"
              className={`form-control ${errors.hospitalName ? 'form-control--error' : ''}`}
              value={form.hospitalName}
              onChange={(e) => setForm((p) => ({ ...p, hospitalName: e.target.value }))}
            />
            <datalist id="sos-hospital-options">
              {cityHospitals.map((h) => (
                <option key={h.id} value={h.name} />
              ))}
            </datalist>
            {errors.hospitalName && <span className="form-error">{errors.hospitalName}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-urgency">
              Urgency Level <span className="form-required">*</span>
            </label>
            <select
              id="sos-urgency"
              className="form-control"
              value={form.urgency}
              onChange={(e) => setForm((p) => ({ ...p, urgency: e.target.value }))}
            >
              {URGENCY_LEVELS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-reqby">
              Required By Date &amp; Time <span className="form-required">*</span>
            </label>
            <input
              id="sos-reqby"
              type="datetime-local"
              className={`form-control ${errors.requiredBy ? 'form-control--error' : ''}`}
              value={form.requiredBy}
              onChange={(e) => setForm((p) => ({ ...p, requiredBy: e.target.value }))}
            />
            {errors.requiredBy && <span className="form-error">{errors.requiredBy}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="sos-contact">
              Preferred Contact Method
            </label>
            <select
              id="sos-contact"
              className="form-control"
              value={form.contactMethod}
              onChange={(e) => setForm((p) => ({ ...p, contactMethod: e.target.value }))}
            >
              <option value="In-App & Phone">In-App &amp; Phone</option>
              <option value="In-App Only">In-App Notification Only</option>
              <option value="Hospital Desk Callback">Hospital Desk Callback</option>
            </select>
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="sos-notes">
              Non-Confidential Coordination Notes (Optional)
            </label>
            <textarea
              id="sos-notes"
              className="form-control"
              placeholder="Ward desk hours or blood bank entrance instructions (avoid private medical records)."
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
        </div>

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <Send size={16} />
          {submitting ? 'Submitting Request…' : isEmergencySos ? 'Submit Tracked Emergency SOS' : 'Create Blood Request'}
        </button>
      </form>

      <ConfirmDialog
        open={showDupModal}
        title="Possible Duplicate Request Detected"
        message="An active request with similar hospital, blood group, city, and date already exists. Duplicate requests are never deleted automatically—would you still like to create a new tracked request?"
        confirmLabel="Yes, Proceed Anyway"
        cancelLabel="Review Existing Requests"
        onCancel={() => setShowDupModal(false)}
        onConfirm={executeCreate}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {duplicates.map(({ request: dup, reasons }) => (
            <div key={dup.id} className="card card--soft" style={{ padding: '0.75rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                <span className="mono">{dup.id}</span> · {dup.bloodGroup} · {dup.hospitalName} ({dup.status})
              </div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                Matched on: {reasons.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </ConfirmDialog>
    </div>
  );
}
