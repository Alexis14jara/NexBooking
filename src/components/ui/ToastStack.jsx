import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {toast.tone === 'success' ? (
              <CheckCircle2 size={16} color="var(--accent-beige)" aria-hidden="true" />
            ) : (
              <Info size={16} color="var(--accent-beige)" aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onDismiss(toast.id)}
            aria-label="Cerrar notificación"
            style={{ border: 'none', padding: '2px', borderRadius: '4px' }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
