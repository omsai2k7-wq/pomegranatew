import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { REQUEST_STATUSES } from '../utils/constants.js';

const MAIN_FLOW = REQUEST_STATUSES.slice(0, 6);

export function MultiDonorProgress({ request }) {
  if (!request) return null;
  const responses = request.donorResponses || [];
  const accepted = responses.filter((r) => r.status === 'accepted').length;
  const pending = responses.filter((r) => r.status === 'pending').length;
  const declined = responses.filter((r) => r.status === 'declined').length;
  const required = Math.max(1, Number(request.unitsRequired || 1));
  const remaining = Math.max(0, required - accepted);
  const pct = Math.min(100, Math.round((accepted / required) * 100));

  const currentIdx = MAIN_FLOW.indexOf(request.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.85rem' }}>
        <strong>
          Multi-Donor Coordination: {accepted} / {required} unit(s) accepted
        </strong>
        <span className="text-muted">
          {remaining === 0 ? 'Target donor commitments met' : `${remaining} unit(s) remaining`}
        </span>
      </div>

      <div className="progress-track" aria-label={`Coordination progress ${pct}%`}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.78rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#335B3E', fontWeight: 600 }}>
          <CheckCircle2 size={14} /> Accepted: {accepted}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#92400E', fontWeight: 600 }}>
          <Clock size={14} /> Pending: {pending}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#77717A', fontWeight: 600 }}>
          <XCircle size={14} /> Declined: {declined}
        </span>
      </div>

      {!['Cancelled', 'Expired'].includes(request.status) && (
        <div className="status-stepper" aria-label="Request lifecycle stages">
          {MAIN_FLOW.map((step, i) => {
            const cls =
              i < currentIdx
                ? 'status-step--done'
                : i === currentIdx
                ? 'status-step--current'
                : '';
            return (
              <span key={step} className={`status-step ${cls}`}>
                {step}
              </span>
            );
          })}
        </div>
      )}

      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
        Note: Coordination tracking only — not a guarantee of blood availability or transfusion compatibility.
      </div>
    </div>
  );
}
