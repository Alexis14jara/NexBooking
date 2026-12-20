import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { validateCustomerForm } from '../../services/bookingService.js';
import { DemoNotice } from '../ui/DemoNotice.jsx';

export function StepCustomer({ formValues, onChangeField, onBack, onContinue }) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    const result = validateCustomerForm(formValues);
    setErrors(result.errors);
    if (result.isValid) {
      onContinue();
    }
  }

  function handleInputChange(field, value) {
    const updated = { ...formValues, [field]: value };
    onChangeField(field, value);
    if (touched) {
      setErrors(validateCustomerForm(updated).errors);
    }
  }

  return (
    <form className="surface-card" onSubmit={handleSubmit} noValidate>
      <h2 className="section-heading">4. Datos del cliente</h2>
      <p className="section-subheading">
        Completa los datos de contacto de prueba para identificar tu reserva en la demostración.
      </p>

      <div style={{ marginTop: '1.25rem' }}>
        <DemoNotice>
          <strong>Contenido de demostración:</strong> No ingreses información personal real. Estos
          datos solo se guardan en el <code>localStorage</code> de tu navegador.
        </DemoNotice>
      </div>

      <div style={{ display: 'grid', gap: '1rem', marginTop: '1.25rem' }}>
        <div className="field-group">
          <label htmlFor="customer-name" className="field-label">
            Nombre y apellido *
          </label>
          <input
            id="customer-name"
            type="text"
            className={`field-input ${errors.customerName ? 'has-error' : ''}`}
            placeholder="Ej. Ana Torres (Demo)"
            value={formValues.customerName}
            onChange={(e) => handleInputChange('customerName', e.target.value)}
            required
          />
          {errors.customerName && <span className="field-error">{errors.customerName}</span>}
        </div>

        <div className="field-group">
          <label htmlFor="customer-email" className="field-label">
            Correo electrónico *
          </label>
          <input
            id="customer-email"
            type="email"
            className={`field-input ${errors.email ? 'has-error' : ''}`}
            placeholder="Ej. ana.torres@ejemplo.demo"
            value={formValues.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            required
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="field-group">
          <label htmlFor="customer-phone" className="field-label">
            Teléfono de contacto *
          </label>
          <input
            id="customer-phone"
            type="tel"
            className={`field-input ${errors.phone ? 'has-error' : ''}`}
            placeholder="Ej. +595 981 000 123"
            value={formValues.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            required
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>
      </div>

      <div className="wizard-footer">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Volver
        </button>
        <button type="submit" className="btn btn-primary">
          Revisar reserva
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
