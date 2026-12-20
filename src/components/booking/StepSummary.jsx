import React from 'react';
import { ArrowLeft, CheckCircle2, Edit3 } from 'lucide-react';
import { formatGuarani, formatIsoDateReadable } from '../../services/bookingService.js';
import { DemoNotice } from '../ui/DemoNotice.jsx';

export function StepSummary({
  service,
  draft,
  errorMessage,
  onEditStep,
  onBack,
  onConfirm,
}) {
  return (
    <div className="surface-card">
      <h2 className="section-heading">5. Revisar reserva</h2>
      <p className="section-subheading">
        Verifica todos los detalles antes de registrar la reserva en la demostración.
      </p>

      <div
        style={{
          marginTop: '1.25rem',
          padding: '1.25rem',
          backgroundColor: 'var(--bg-main)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          display: 'grid',
          gap: '0.85rem',
        }}
      >
        <div className="summary-line">
          <span className="summary-line-label">Servicio</span>
          <span className="summary-line-value">
            {service?.name} ({service?.durationMinutes} min)
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Precio ilustrativo</span>
          <span className="summary-line-value" style={{ color: 'var(--accent-beige)' }}>
            {formatGuarani(service?.price)}
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Fecha y hora</span>
          <span className="summary-line-value">
            {formatIsoDateReadable(draft.date)} · {draft.time} hs
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Cliente</span>
          <span className="summary-line-value">{draft.customerName}</span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Correo</span>
          <span className="summary-line-value">{draft.email}</span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Teléfono</span>
          <span className="summary-line-value">{draft.phone}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onEditStep(1)}
        >
          <Edit3 size={14} /> Cambiar servicio
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onEditStep(2)}
        >
          <Edit3 size={14} /> Cambiar fecha / hora
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onEditStep(4)}
        >
          <Edit3 size={14} /> Editar datos
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--status-cancelled-border)',
            backgroundColor: 'var(--status-cancelled-bg)',
            color: 'var(--status-cancelled-text)',
            fontSize: '0.88rem',
          }}
        >
          {errorMessage}
        </div>
      )}

      <div style={{ marginTop: '1.25rem' }}>
        <DemoNotice>
          Esta es una reserva de demostración; no se enviarán notificaciones reales.
        </DemoNotice>
      </div>

      <div className="wizard-footer">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Volver
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          <CheckCircle2 size={16} aria-hidden="true" />
          Confirmar reserva demo
        </button>
      </div>
    </div>
  );
}
