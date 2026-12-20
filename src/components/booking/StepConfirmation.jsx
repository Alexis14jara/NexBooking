import React from 'react';
import { CalendarCheck2, LayoutDashboard, RotateCcw } from 'lucide-react';
import { formatGuarani, formatIsoDateReadable } from '../../services/bookingService.js';
import { DemoNotice } from '../ui/DemoNotice.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';

export function StepConfirmation({
  booking,
  service,
  onResetFlow,
  onBackToHome,
  onGoToAdmin,
}) {
  if (!booking) return null;

  return (
    <div className="surface-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: 'var(--accent-beige-soft)',
            border: '1px solid var(--accent-beige-border)',
            color: 'var(--accent-beige)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <CalendarCheck2 size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="section-heading">Reserva de demostración registrada</h2>
          <p className="section-subheading">
            Ya se encuentra visible en el panel de Administración y el horario quedó bloqueado.
          </p>
        </div>
      </div>

      <div className="confirmation-code-box">
        <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
          CÓDIGO DEMO
        </span>
        <span>{booking.code}</span>
      </div>

      <div
        style={{
          marginTop: '1.5rem',
          padding: '1.25rem',
          backgroundColor: 'var(--bg-main)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          display: 'grid',
          gap: '0.85rem',
        }}
      >
        <div className="summary-line">
          <span className="summary-line-label">Estado inicial</span>
          <span className="summary-line-value">
            <StatusBadge status={booking.status} />
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Servicio</span>
          <span className="summary-line-value">
            {service?.name} ({service?.durationMinutes} min · {formatGuarani(service?.price)})
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Fecha y horario</span>
          <span className="summary-line-value">
            {formatIsoDateReadable(booking.date)} · {booking.time} hs
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Cliente</span>
          <span className="summary-line-value">
            {booking.customerName} ({booking.email})
          </span>
        </div>
      </div>

      <div style={{ marginTop: '1.25rem' }}>
        <DemoNotice>
          Esta acción es simulada y local al navegador. No se envió ningún correo ni mensaje real.
        </DemoNotice>
      </div>

      <div className="wizard-footer">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onBackToHome}>
            Volver al inicio
          </button>
          <button type="button" className="btn btn-ghost" onClick={onResetFlow}>
            <RotateCcw size={15} aria-hidden="true" />
            Nueva reserva demo
          </button>
        </div>
        <button type="button" className="btn btn-primary" onClick={onGoToAdmin}>
          <LayoutDashboard size={16} aria-hidden="true" />
          Ver en Administración
        </button>
      </div>
    </div>
  );
}
