import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  subtitle = '',
  size = 'md',
  children,
  footer = null,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass =
    size === 'sm' ? 'modal-panel--sm' : size === 'lg' ? 'modal-panel--lg' : '';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`modal-panel ${sizeClass}`}>
        <div className="modal-header">
          <div>
            <h3 id="modal-heading" style={{ margin: 0 }}>
              {title}
            </h3>
            {subtitle && (
              <p className="text-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div>{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
