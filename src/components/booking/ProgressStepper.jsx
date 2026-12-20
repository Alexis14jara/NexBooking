import React from 'react';
import { Check } from 'lucide-react';

export const BOOKING_STEPS = [
  { id: 1, label: 'Servicio' },
  { id: 2, label: 'Fecha' },
  { id: 3, label: 'Horario' },
  { id: 4, label: 'Datos' },
  { id: 5, label: 'Revisar' },
  { id: 6, label: 'Confirmación' },
];

export function ProgressStepper({ currentStep, maxReachableStep, onStepClick }) {
  return (
    <nav className="stepper-bar" aria-label="Progreso de reserva">
      {BOOKING_STEPS.map((step) => {
        const isCurrent = step.id === currentStep;
        const isCompleted = step.id < currentStep;
        const canJump = currentStep < 6 && step.id < currentStep && step.id <= maxReachableStep;

        return (
          <button
            key={step.id}
            type="button"
            className={`stepper-item ${isCurrent ? 'is-current' : ''} ${
              isCompleted ? 'is-completed' : ''
            }`}
            onClick={() => canJump && onStepClick(step.id)}
            disabled={!canJump}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span className="stepper-dot">
              {isCompleted ? <Check size={14} aria-hidden="true" /> : step.id}
            </span>
            <span className="stepper-label">{step.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
