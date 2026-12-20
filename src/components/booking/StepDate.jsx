import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatLocalIsoDate } from '../../data/mockData.js';
import { getAvailableSlotsForDate } from '../../services/bookingService.js';

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function StepDate({
  selectedDate,
  serviceId,
  services,
  bookings,
  settings,
  onSelectDate,
  onBack,
  onContinue,
}) {
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => formatLocalIsoDate(today), [today]);

  const [viewMonth, setViewMonth] = useState(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const monthTitle = viewMonth.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-first grid offset (0 = Mon ... 6 = Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const dateObj = new Date(year, month, dayNum);
      const iso = formatLocalIsoDate(dateObj);
      const availableSlots = getAvailableSlotsForDate({
        isoDate: iso,
        serviceId,
        services,
        bookings,
        settings,
        todayIso,
      });

      cells.push({
        type: 'day',
        key: iso,
        iso,
        dayNum,
        isToday: iso === todayIso,
        isAvailable: availableSlots.length > 0,
        slotsCount: availableSlots.length,
      });
    }

    return cells;
  }, [year, month, serviceId, services, bookings, settings, todayIso]);

  return (
    <div className="surface-card">
      <h2 className="section-heading">2. Elegir fecha</h2>
      <p className="section-subheading">
        Los días pasados, no laborables o sin cupos disponibles se muestran bloqueados.
      </p>

      <div className="calendar-box">
        <div className="calendar-header">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={isCurrentMonth}
            onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            aria-label="Mes anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="calendar-month-title">{monthTitle}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            aria-label="Mes siguiente"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="calendar-weekdays">
          {WEEKDAY_LABELS.map((day) => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-days">
          {calendarCells.map((cell) => {
            if (cell.type === 'empty') {
              return <div key={cell.key} className="calendar-day-empty" aria-hidden="true" />;
            }

            const isSelected = cell.iso === selectedDate;
            return (
              <button
                key={cell.key}
                type="button"
                className={`calendar-day ${isSelected ? 'is-selected' : ''} ${
                  cell.isToday ? 'is-today' : ''
                }`}
                disabled={!cell.isAvailable}
                onClick={() => onSelectDate(cell.iso)}
                aria-label={`${cell.iso}${cell.isAvailable ? `, ${cell.slotsCount} horarios` : ', sin disponibilidad'}`}
                aria-pressed={isSelected}
              >
                <span>{cell.dayNum}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="wizard-footer">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Volver
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedDate}
          onClick={onContinue}
        >
          Continuar a horario
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
