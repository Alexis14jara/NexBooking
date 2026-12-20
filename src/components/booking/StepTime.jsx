import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import {
  formatIsoDateReadable,
  getAvailableSlotsForDate,
} from '../../services/bookingService.js';

export function StepTime({
  selectedDate,
  selectedTime,
  serviceId,
  services,
  bookings,
  settings,
  onSelectTime,
  onBack,
  onContinue,
}) {
  const availableSlots = useMemo(
    () =>
      getAvailableSlotsForDate({
        isoDate: selectedDate,
        serviceId,
        services,
        bookings,
        settings,
      }),
    [selectedDate, serviceId, services, bookings, settings]
  );

  return (
    <div className="surface-card">
      <h2 className="section-heading">3. Elegir horario</h2>
      <p className="section-subheading">
        Horarios simulados disponibles para el{' '}
        <strong style={{ color: 'var(--text-primary)' }}>
          {formatIsoDateReadable(selectedDate)}
        </strong>
        . Los horarios ya reservados no se muestran.
      </p>

      {availableSlots.length === 0 ? (
        <div
          style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-main)',
          }}
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            No quedan horarios disponibles para esta fecha y duración. Vuelve al paso anterior
            para elegir otro día.
          </p>
        </div>
      ) : (
        <div className="slots-grid" role="group" aria-label="Horarios disponibles">
          {availableSlots.map((slot) => {
            const isSelected = slot === selectedTime;
            return (
              <button
                key={slot}
                type="button"
                className={`slot-btn ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectTime(slot)}
                aria-pressed={isSelected}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} aria-hidden="true" />
                  {slot}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="wizard-footer">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Volver
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedTime || !availableSlots.includes(selectedTime)}
          onClick={onContinue}
        >
          Continuar a datos
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
