import React from 'react';

const STATUS_CLASS_MAP = {
  Submitted: 'badge--submitted',
  'Searching for Donors': 'badge--searching',
  'Donors Notified': 'badge--notified',
  'Responses Received': 'badge--responses',
  'Assistance Coordinated': 'badge--coordinated',
  Fulfilled: 'badge--fulfilled',
  Cancelled: 'badge--cancelled',
  Expired: 'badge--expired',
};

const URGENCY_CLASS_MAP = {
  Critical: 'badge--critical',
  Urgent: 'badge--urgent',
  Standard: 'badge--standard',
};

export function RequestStatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS_MAP[status] || 'badge--neutral'}`}>{status}</span>;
}

export function UrgencyBadge({ urgency }) {
  return <span className={`badge ${URGENCY_CLASS_MAP[urgency] || 'badge--neutral'}`}>{urgency}</span>;
}

export function BloodGroupBadge({ bloodGroup }) {
  return <span className="badge badge--blood">{bloodGroup}</span>;
}

export function DemoBadge({ label = 'Demo Data' }) {
  return <span className="badge badge--demo">{label}</span>;
}
