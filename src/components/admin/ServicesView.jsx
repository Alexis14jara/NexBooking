import React, { useState } from 'react';
import { Edit2, Plus, Power } from 'lucide-react';
import { formatGuarani } from '../../services/bookingService.js';
import { Modal } from '../ui/Modal.jsx';

export function ServicesView({ services, onUpdateService, onCreateService }) {
  const [editingService, setEditingService] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    durationMinutes: 45,
    price: 80000,
    active: true,
  });

  function openEdit(service) {
    setIsCreating(false);
    setEditingService(service);
    setForm({
      name: service.name,
      description: service.description,
      durationMinutes: service.durationMinutes,
      price: service.price,
      active: service.active,
    });
  }

  function openCreate() {
    setEditingService(null);
    setIsCreating(true);
    setForm({
      name: '',
      description: '',
      durationMinutes: 45,
      price: 80000,
      active: true,
    });
  }

  function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (isCreating) {
      onCreateService(form);
    } else if (editingService) {
      onUpdateService(editingService.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        durationMinutes: Number(form.durationMinutes) || 30,
        price: Number(form.price) || 0,
        active: Boolean(form.active),
      });
    }
    setEditingService(null);
    setIsCreating(false);
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Los cambios en duración, precio o estado activo actualizan el catálogo público en tiempo real.
        </p>
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={15} /> Nuevo servicio demo
        </button>
      </div>

      <div className="services-grid" style={{ marginTop: 0 }}>
        {services.map((service) => (
          <article key={service.id} className="surface-card" style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <h3 className="service-title">{service.name}</h3>
              <span className={`badge ${service.active ? 'badge-confirmed' : 'badge-neutral'}`}>
                {service.active ? 'Activo' : 'Inactivo'}
              </span>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {service.description}
            </p>

            <div className="service-meta">
              <span className="service-duration">{service.durationMinutes} min</span>
              <span className="service-price">{formatGuarani(service.price)}</span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openEdit(service)}
              >
                <Edit2 size={14} /> Editar
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onUpdateService(service.id, { active: !service.active })}
              >
                <Power size={14} /> {service.active ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <Modal
        isOpen={Boolean(editingService) || isCreating}
        onClose={() => {
          setEditingService(null);
          setIsCreating(false);
        }}
        title={isCreating ? 'Crear servicio de demostración' : `Editar: ${editingService?.name}`}
        subtitle="Cambios guardados localmente en tu navegador"
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
          <div className="field-group">
            <label htmlFor="srv-name" className="field-label">
              Nombre del servicio *
            </label>
            <input
              id="srv-name"
              type="text"
              className="field-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="srv-desc" className="field-label">
              Descripción
            </label>
            <textarea
              id="srv-desc"
              className="field-textarea"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="field-group">
              <label htmlFor="srv-duration" className="field-label">
                Duración (min)
              </label>
              <input
                id="srv-duration"
                type="number"
                min={15}
                step={15}
                max={240}
                className="field-input"
                value={form.durationMinutes}
                onChange={(e) => setForm((p) => ({ ...p, durationMinutes: e.target.value }))}
              />
            </div>

            <div className="field-group">
              <label htmlFor="srv-price" className="field-label">
                Precio ilustrativo (Gs.)
              </label>
              <input
                id="srv-price"
                type="number"
                min={0}
                step={5000}
                className="field-input"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              />
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
            />
            Visible en el flujo público de reservas
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditingService(null);
                setIsCreating(false);
              }}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Guardar cambios
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
