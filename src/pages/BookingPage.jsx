import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  formatGuarani,
  formatIsoDateReadable,
  getServiceById,
} from '../services/bookingService.js';
import { ProgressStepper } from '../components/booking/ProgressStepper.jsx';
import { StepService } from '../components/booking/StepService.jsx';
import { StepDate } from '../components/booking/StepDate.jsx';
import { StepTime } from '../components/booking/StepTime.jsx';
import { StepCustomer } from '../components/booking/StepCustomer.jsx';
import { StepSummary } from '../components/booking/StepSummary.jsx';
import { StepConfirmation } from '../components/booking/StepConfirmation.jsx';
import { DemoNotice } from '../components/ui/DemoNotice.jsx';

const INITIAL_DRAFT = {
  serviceId: '',
  date: '',
  time: '',
  customerName: '',
  email: '',
  phone: '',
};

export function BookingPage({
  publicTab,
  onChangePublicTab,
  services,
  bookings,
  settings,
  onCreateBooking,
  onGoToAdmin,
}) {
  const [step, setStep] = useState(1);
  const [maxReachableStep, setMaxReachableStep] = useState(1);
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [confirmError, setConfirmError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const wizardRef = useRef(null);

  const selectedService = useMemo(
    () => getServiceById(services, draft.serviceId),
    [services, draft.serviceId]
  );

  function goToStep(nextStep) {
    setStep(nextStep);
    setMaxReachableStep((prev) => Math.max(prev, nextStep));
    setConfirmError('');
  }

  function handleStartBooking(preselectedServiceId = '') {
    onChangePublicTab('reservas');
    if (preselectedServiceId) {
      setDraft((prev) => ({
        ...prev,
        serviceId: preselectedServiceId,
        date: '',
        time: '',
      }));
      setConfirmedBooking(null);
      setStep(2);
      setMaxReachableStep(2);
    } else if (step === 6) {
      setDraft(INITIAL_DRAFT);
      setConfirmedBooking(null);
      setStep(1);
      setMaxReachableStep(1);
    }
    window.setTimeout(() => {
      wizardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }

  function handleSelectService(serviceId) {
    setDraft((prev) => ({
      ...prev,
      serviceId,
      // Reset date/time if duration changes so availability stays accurate
      date: prev.serviceId === serviceId ? prev.date : '',
      time: prev.serviceId === serviceId ? prev.time : '',
    }));
  }

  function handleSelectDate(isoDate) {
    setDraft((prev) => ({
      ...prev,
      date: isoDate,
      time: prev.date === isoDate ? prev.time : '',
    }));
  }

  function handleSelectTime(time) {
    setDraft((prev) => ({ ...prev, time }));
  }

  function handleChangeField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleConfirmBooking() {
    try {
      const created = onCreateBooking(draft);
      setConfirmedBooking(created);
      setConfirmError('');
      setStep(6);
      setMaxReachableStep(6);
    } catch (error) {
      setConfirmError(error.message || 'No se pudo completar la reserva de demostración.');
    }
  }

  function handleResetFlow() {
    setDraft(INITIAL_DRAFT);
    setConfirmedBooking(null);
    setConfirmError('');
    setStep(1);
    setMaxReachableStep(1);
  }

  function handleBackToHome() {
    handleResetFlow();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="public-main">
      <div className="container">
        {publicTab === 'servicios' && (
          <section aria-labelledby="services-page-title">
            <div style={{ maxWidth: '64ch' }}>
              <h1 id="services-page-title" className="hero-title" style={{ fontSize: '2rem' }}>
                Servicios de demostración
              </h1>
              <p className="section-subheading" style={{ marginTop: '0.5rem' }}>
                Catálogo de ejemplo editable desde Administración. Los cambios realizados en el
                panel administrativo se reflejan aquí de inmediato.
              </p>
            </div>

            <div className="services-grid" style={{ marginTop: '1.75rem' }}>
              {services
                .filter((s) => s.active)
                .map((service) => (
                  <article key={service.id} className="service-card">
                    <div>
                      <h2 className="service-title">{service.name}</h2>
                      <p className="service-desc">{service.description}</p>
                    </div>
                    <div>
                      <div className="service-meta">
                        <span className="service-duration">
                          <Clock size={14} aria-hidden="true" />
                          {service.durationMinutes} min
                        </span>
                        <span className="service-price">{formatGuarani(service.price)}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '1rem' }}
                        onClick={() => handleStartBooking(service.id)}
                      >
                        Reservar este servicio
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        )}

        {publicTab === 'como-funciona' && (
          <section aria-labelledby="how-page-title" style={{ display: 'grid', gap: '1.5rem' }}>
            <div style={{ maxWidth: '66ch' }}>
              <h1 id="how-page-title" className="hero-title" style={{ fontSize: '2rem' }}>
                Cómo funciona NexBooking
              </h1>
              <p className="section-subheading" style={{ marginTop: '0.5rem' }}>
                Arquitectura de demostración frontend que conecta el flujo público de citas con el
                panel administrativo mediante estado compartido en el navegador.
              </p>
            </div>

            <div className="services-grid">
              <article className="surface-card">
                <div style={{ color: 'var(--accent-beige)', marginBottom: '0.75rem' }}>
                  <Calendar size={22} aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600 }}>1. Disponibilidad calculada</h2>
                <p style={{ marginTop: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Los horarios disponibles se generan en tiempo real según el horario comercial (
                  {settings.openingTime} a {settings.closingTime}), el intervalo de bloques (
                  {settings.slotInterval} min) y la duración de cada servicio.
                </p>
              </article>

              <article className="surface-card">
                <div style={{ color: 'var(--accent-beige)', marginBottom: '0.75rem' }}>
                  <CheckCircle2 size={22} aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600 }}>2. Conexión inmediata</h2>
                <p style={{ marginTop: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Al confirmar una reserva demo, el horario ocupado deja de ofrecerse en el calendario
                  público y aparece al instante en el Dashboard, listado y calendario del panel
                  administrativo.
                </p>
              </article>

              <article className="surface-card">
                <div style={{ color: 'var(--accent-beige)', marginBottom: '0.75rem' }}>
                  <ShieldAlert size={22} aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 600 }}>3. Transparencia de demo</h2>
                <p style={{ marginTop: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  No hay backend, pagos ni envío real de correos. Todos los cambios viven en{' '}
                  <code>localStorage</code> y pueden restaurarse en cualquier momento con{' '}
                  <strong>Restablecer demo</strong>.
                </p>
              </article>
            </div>

            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleStartBooking()}
              >
                Probar flujo de reserva
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {publicTab === 'reservas' && (
          <>
            {/* Hero / Inicio */}
            <section className="hero-card" aria-labelledby="hero-heading">
              <div>
                <div className="hero-eyebrow">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>{settings.businessName} · A NovinhoDev demo project</span>
                </div>
                <h1 id="hero-heading" className="hero-title">
                  Reservations made simple.
                </h1>
                <p className="hero-description">
                  Recorre el flujo completo de una reserva en línea: elige un servicio, consulta
                  disponibilidad simulada, registra tus datos de prueba y comprueba al instante cómo
                  se gestiona desde el panel administrativo.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleStartBooking()}
                  >
                    Reservar ahora
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onChangePublicTab('servicios')}
                  >
                    Ver servicios
                  </button>
                </div>
              </div>

              <div className="hero-steps-preview" aria-label="Resumen del proceso">
                <div className="hero-step-item">
                  <span className="hero-step-num">1</span>
                  <div className="hero-step-text">
                    <strong>Elige servicio y fecha</strong>
                    <span>Duraciones reales y calendario sin días pasados.</span>
                  </div>
                </div>
                <div className="hero-step-item">
                  <span className="hero-step-num">2</span>
                  <div className="hero-step-text">
                    <strong>Selecciona horario libre</strong>
                    <span>Los cupos ocupados se bloquean automáticamente.</span>
                  </div>
                </div>
                <div className="hero-step-item">
                  <span className="hero-step-num">3</span>
                  <div className="hero-step-text">
                    <strong>Confirma y revisa en Admin</strong>
                    <span>Código ficticio inmediato y métricas actualizadas.</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 6-Step Booking Wizard */}
            <section ref={wizardRef} className="wizard-wrapper" aria-label="Asistente de reservas">
              <ProgressStepper
                currentStep={step}
                maxReachableStep={maxReachableStep}
                onStepClick={(target) => setStep(target)}
              />

              <div className="wizard-grid">
                <div>
                  {step === 1 && (
                    <StepService
                      services={services}
                      selectedServiceId={draft.serviceId}
                      onSelectService={handleSelectService}
                      onContinue={() => goToStep(2)}
                    />
                  )}
                  {step === 2 && (
                    <StepDate
                      selectedDate={draft.date}
                      serviceId={draft.serviceId}
                      services={services}
                      bookings={bookings}
                      settings={settings}
                      onSelectDate={handleSelectDate}
                      onBack={() => setStep(1)}
                      onContinue={() => goToStep(3)}
                    />
                  )}
                  {step === 3 && (
                    <StepTime
                      selectedDate={draft.date}
                      selectedTime={draft.time}
                      serviceId={draft.serviceId}
                      services={services}
                      bookings={bookings}
                      settings={settings}
                      onSelectTime={handleSelectTime}
                      onBack={() => setStep(2)}
                      onContinue={() => goToStep(4)}
                    />
                  )}
                  {step === 4 && (
                    <StepCustomer
                      formValues={draft}
                      onChangeField={handleChangeField}
                      onBack={() => setStep(3)}
                      onContinue={() => goToStep(5)}
                    />
                  )}
                  {step === 5 && (
                    <StepSummary
                      service={selectedService}
                      draft={draft}
                      errorMessage={confirmError}
                      onEditStep={(target) => setStep(target)}
                      onBack={() => setStep(4)}
                      onConfirm={handleConfirmBooking}
                    />
                  )}
                  {step === 6 && (
                    <StepConfirmation
                      booking={confirmedBooking}
                      service={getServiceById(services, confirmedBooking?.serviceId)}
                      onResetFlow={handleResetFlow}
                      onBackToHome={handleBackToHome}
                      onGoToAdmin={onGoToAdmin}
                    />
                  )}
                </div>

                {/* Live Selection Sidebar */}
                <aside className="wizard-sidebar" aria-label="Resumen actual de reserva">
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Tu selección</h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      Paso {step} de 6 · Reserva ficticia
                    </p>
                  </div>

                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <div className="summary-line">
                      <span className="summary-line-label">Servicio</span>
                      <span className="summary-line-value">
                        {selectedService ? selectedService.name : 'Sin elegir'}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span className="summary-line-label">Duración</span>
                      <span className="summary-line-value">
                        {selectedService ? `${selectedService.durationMinutes} min` : '—'}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span className="summary-line-label">Precio</span>
                      <span
                        className="summary-line-value"
                        style={{ color: selectedService ? 'var(--accent-beige)' : undefined }}
                      >
                        {selectedService ? formatGuarani(selectedService.price) : '—'}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span className="summary-line-label">Fecha</span>
                      <span className="summary-line-value">
                        {draft.date ? formatIsoDateReadable(draft.date) : '—'}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span className="summary-line-label">Horario</span>
                      <span className="summary-line-value">
                        {draft.time ? `${draft.time} hs` : '—'}
                      </span>
                    </div>
                  </div>

                  <DemoNotice>
                    Horario comercial de ejemplo: {settings.openingTime} a {settings.closingTime} hs.
                  </DemoNotice>
                </aside>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
