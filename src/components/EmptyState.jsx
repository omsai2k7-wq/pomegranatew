import React from 'react';
import { PomegranatePhoto } from './PomegranatePhoto.jsx';

export function EmptyState({
  title = 'No records found',
  description = 'Try clearing filters or adding a new entry.',
  action = null,
}) {
  return (
    <div className="empty-state">
      <div style={{ marginBottom: '0.65rem' }}>
        <PomegranatePhoto variant="spot" alt="" />
      </div>
      <h3>{title}</h3>
      <p className="text-muted" style={{ maxWidth: '46ch', marginInline: 'auto' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Loading view…' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        padding: '3rem 1rem',
      }}
      role="status"
      aria-live="polite"
    >
      <PomegranatePhoto variant="spot" alt="" />
      <div className="spinner" />
      <span className="text-muted" style={{ fontSize: '0.875rem' }}>
        {label}
      </span>
    </div>
  );
}
