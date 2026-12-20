import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  XCircle,
} from 'lucide-react';
import { BOOKING_STATUSES } from '../../data/mockData.js';
import { formatGuarani, formatIsoDateReadable, getServiceById } from '../../services/bookingService.js';
import { Modal } from '../ui/Modal.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { DemoNotice } from '../ui/DemoNotice.jsx';

export function BookingDetailModal({ booking, services, onClose, onUpdateStatus }) {
  if (!booking) return null;
  const service = getServiceById(services, booking.serviceId);

  return (
    <Modal
      isOpen={Boolean(booking)}
      onClose={onClose}
      title={`Reserva ${booking.code}`}
      subtitle="Detalle y gestión de estado local (datos de demostración)"
      footer={
        <>
          {booking.status !== BOOKING_STATUSES.CONFIRMED && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onUpdateStatus(booking.id, BOOKING_STATUSES.CONFIRMED)}
            >
              <CheckCircle2 size={15} /> Confirmar
            </button>
          )}
          {booking.status !== BOOKING_STATUSES.COMPLETED &&
            booking.status !== BOOKING_STATUSES.CANCELLED && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onUpdateStatus(booking.id, BOOKING_STATUSES.COMPLETED)}
              >
                <Clock size={15} /> Marcar completada
              </button>
            )}
          {booking.status !== BOOKING_STATUSES.CANCELLED && (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => onUpdateStatus(booking.id, BOOKING_STATUSES.CANCELLED)}
            >
              <XCircle size={15} /> Cancelar reserva
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Cerrar
          </button>
        </>
      }
    >
      <div
        style={{
          padding: '1rem',
          backgroundColor: 'var(--bg-main)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          display: 'grid',
          gap: '0.75rem',
        }}
      >
        <div className="summary-line">
          <span className="summary-line-label">Estado actual</span>
          <span className="summary-line-value">
            <StatusBadge status={booking.status} />
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Cliente</span>
          <span className="summary-line-value">{booking.customerName}</span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Correo</span>
          <span className="summary-line-value">{booking.email}</span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Teléfono</span>
          <span className="summary-line-value">{booking.phone}</span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Servicio</span>
          <span className="summary-line-value">
            {service ? `${service.name} (${service.durationMinutes} min)` : booking.serviceId}
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Precio ilustrativo</span>
          <span className="summary-line-value" style={{ color: 'var(--accent-beige)' }}>
            {service ? formatGuarani(service.price) : '—'}
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Fecha y horario</span>
          <span className="summary-line-value">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <CalendarDays size={14} />
              {formatIsoDateReadable(booking.date)} · {booking.time} hs
            </span>
          </span>
        </div>
        <div className="summary-line">
          <span className="summary-line-label">Creada (ISO)</span>
          <span className="summary-line-value" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {booking.createdAt}
          </span>
        </div>
      </div>

      <DemoNotice>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Eye size={14} /> Al cancelar una reserva, ese horario vuelve a quedar libre en el flujo público.
        </span>
      </DemoNotice>
    </Modal>
  );
}
