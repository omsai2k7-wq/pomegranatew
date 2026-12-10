import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function ToastContainer() {
  const { toasts, removeToast } = useStore();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning' || toast.tone === 'error'
            ? AlertCircle
            : Info;
        const iconColor =
          toast.tone === 'success'
            ? '#477A55'
            : toast.tone === 'warning'
            ? '#B45309'
            : '#B51F36';
        return (
          <div
            key={toast.id}
            className={`toast toast--${toast.tone === 'error' ? 'danger' : toast.tone}`}
            role="status"
          >
            <Icon size={18} color={iconColor} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700 }}>{toast.title}</div>
              {toast.message && (
                <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: 2 }}>
                  {toast.message}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ minHeight: 28, padding: '0.2rem' }}
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss message"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
