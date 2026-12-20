import React from 'react';
import { SearchX } from 'lucide-react';

export function EmptyState({ icon: Icon = SearchX, title, description, actionLabel, onAction }) {
  return (
    <div
      className="surface-card"
      style={{
        textAlign: 'center',
        paddingBlock: '2.5rem',
        display: 'grid',
        justifyItems: 'center',
        gap: '0.75rem',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          backgroundColor: 'var(--bg-main)',
          border: '1px solid var(--border-subtle)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-secondary)',
        }}
      >
        <Icon size={20} aria-hidden="true" />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{title}</h3>
      {description && (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '42ch' }}>
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
