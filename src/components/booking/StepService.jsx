import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { formatGuarani } from '../../services/bookingService.js';

export function StepService({ services, selectedServiceId, onSelectService, onContinue }) {
  const activeServices = services.filter((service) => service.active);

  return (
    <div className="surface-card">
      <h2 className="section-heading">1. Elegir servicio</h2>
      <p className="section-subheading">
        Selecciona el tipo de atención ficticia para calcular la duración y horarios disponibles.
      </p>

      {activeServices.length === 0 ? (
        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          No hay servicios activos en este momento. Puedes activarlos desde el panel de Administración.
        </p>
      ) : (
        <div className="services-grid">
          {activeServices.map((service) => {
            const isSelected = service.id === selectedServiceId;
            return (
              <button
                key={service.id}
                type="button"
                className={`service-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectService(service.id)}
                aria-pressed={isSelected}
              >
                <div>
                  <h3 className="service-title">{service.name}</h3>
                  <p className="service-desc">{service.description}</p>
                </div>
                <div className="service-meta">
                  <span className="service-duration">
                    <Clock size={14} aria-hidden="true" />
                    {service.durationMinutes} min
                  </span>
                  <span className="service-price">{formatGuarani(service.price)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="wizard-footer">
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Precios y duraciones ilustrativos de demostración
        </span>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedServiceId}
          onClick={onContinue}
        >
          Continuar a fecha
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
