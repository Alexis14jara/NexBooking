import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { DemoNotice } from '../ui/DemoNotice.jsx';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
  { id: 6, label: 'Sáb' },
  { id: 0, label: 'Dom' },
];

export function SettingsView({ settings, onUpdateSettings, onResetDemo }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function toggleDay(dayId) {
    setForm((prev) => {
      const exists = prev.workingDays.includes(dayId);
      const nextDays = exists
        ? prev.workingDays.filter((d) => d !== dayId)
        : [...prev.workingDays, dayId];
      return { ...prev, workingDays: nextDays };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onUpdateSettings({
      businessName: form.businessName.trim() || 'NexBooking Studio (Demo)',
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      slotInterval: Number(form.slotInterval) || 30,
      workingDays: form.workingDays,
    });
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '720px' }}>
      <form className="surface-card" onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
        <div>
          <h2 className="section-heading" style={{ fontSize: '1.15rem' }}>
            Configuración comercial de ejemplo
          </h2>
          <p className="section-subheading">
            Ajusta horarios e intervalos locales. El calendario público recalcula los cupos al instante.
          </p>
        </div>

        <div className="field-group">
          <label htmlFor="cfg-business-name" className="field-label">
            Nombre del negocio (demo)
          </label>
          <input
            id="cfg-business-name"
            type="text"
            className="field-input"
            value={form.businessName}
            onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
          <div className="field-group">
            <label htmlFor="cfg-open" className="field-label">
              Hora de apertura
            </label>
            <input
              id="cfg-open"
              type="time"
              className="field-input"
              value={form.openingTime}
              onChange={(e) => setForm((p) => ({ ...p, openingTime: e.target.value }))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="cfg-close" className="field-label">
              Hora de cierre
            </label>
            <input
              id="cfg-close"
              type="time"
              className="field-input"
              value={form.closingTime}
              onChange={(e) => setForm((p) => ({ ...p, closingTime: e.target.value }))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="cfg-interval" className="field-label">
              Intervalo de bloques
            </label>
            <select
              id="cfg-interval"
              className="field-select"
              value={form.slotInterval}
              onChange={(e) => setForm((p) => ({ ...p, slotInterval: Number(e.target.value) }))}
            >
              <option value={15}>15 minutos</option>
              <option value={30}>30 minutos</option>
              <option value={60}>60 minutos</option>
            </select>
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">Días laborales habilitados</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 4 }}>
            {DAYS_OF_WEEK.map((day) => {
              const active = form.workingDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggleDay(day.id)}
                  aria-pressed={active}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Guardar ajustes locales
          </button>
        </div>
      </form>

      <section className="surface-card" style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Persistencia y restablecimiento</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            <code>localStorage</code> no es una base de datos segura ni compartida. Los cambios
            existen únicamente en este navegador y dispositivo.
          </p>
        </div>

        <DemoNotice>
          Si deseas volver al estado inicial de la demostración (reservas, servicios y horarios de
          ejemplo), utiliza el botón de restablecimiento.
        </DemoNotice>

        <div>
          <button type="button" className="btn btn-secondary" onClick={onResetDemo}>
            <RotateCcw size={16} /> Restablecer demo
          </button>
        </div>
      </section>
    </div>
  );
}
