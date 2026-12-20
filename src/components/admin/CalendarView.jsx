import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDaysToDate, formatLocalIsoDate } from '../../data/mockData.js';
import { formatIsoDateReadable, formatShortDayLabel, getServiceById } from '../../services/bookingService.js';
import { StatusBadge } from '../ui/StatusBadge.jsx';

export function CalendarView({ bookings, services, onOpenBooking }) {
  const [viewMode, setViewMode] = useState('week'); // 'week' | 'day'
  const [anchorDate, setAnchorDate] = useState(() => new Date());

  const todayIso = useMemo(() => formatLocalIsoDate(new Date()), []);

  const visibleDays = useMemo(() => {
    if (viewMode === 'day') {
      return [formatLocalIsoDate(anchorDate)];
    }
    // Monday-based week around anchorDate
    const dayOfWeek = (anchorDate.getDay() + 6) % 7;
    const monday = addDaysToDate(anchorDate, -dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => formatLocalIsoDate(addDaysToDate(monday, i)));
  }, [viewMode, anchorDate]);

  function shiftAnchor(direction) {
    const delta = viewMode === 'day' ? direction : direction * 7;
    setAnchorDate((prev) => addDaysToDate(prev, delta));
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div
        className="surface-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftAnchor(-1)}
            aria-label="Período anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setAnchorDate(new Date())}
          >
            Hoy
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftAnchor(1)}
            aria-label="Período siguiente"
          >
            <ChevronRight size={16} />
          </button>
          <span style={{ marginLeft: 8, fontSize: '0.92rem', fontWeight: 600 }}>
            {viewMode === 'day'
              ? formatIsoDateReadable(visibleDays[0])
              : `${formatShortDayLabel(visibleDays[0])} — ${formatIsoDateReadable(visibleDays[6])}`}
          </span>
        </div>

        <div className="area-switcher">
          <button
            type="button"
            className={`area-tab ${viewMode === 'week' ? 'is-active' : ''}`}
            onClick={() => setViewMode('week')}
            style={{ padding: '5px 12px', fontSize: '0.82rem' }}
          >
            Vista semanal
          </button>
          <button
            type="button"
            className={`area-tab ${viewMode === 'day' ? 'is-active' : ''}`}
            onClick={() => setViewMode('day')}
            style={{ padding: '5px 12px', fontSize: '0.82rem' }}
          >
            Vista diaria
          </button>
        </div>
      </div>

      {viewMode === 'week' ? (
        <div className="week-grid">
          {visibleDays.map((iso) => {
            const dayBookings = bookings
              .filter((b) => b.date === iso)
              .sort((a, b) => a.time.localeCompare(b.time));
            const isToday = iso === todayIso;

            return (
              <div key={iso} className={`week-day-col ${isToday ? 'is-today' : ''}`}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '6px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      color: isToday ? 'var(--accent-beige)' : 'var(--text-primary)',
                    }}
                  >
                    {formatShortDayLabel(iso)}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {dayBookings.length}
                  </span>
                </div>

                {dayBookings.length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Sin reservas
                  </span>
                ) : (
                  dayBookings.map((booking) => {
                    const service = getServiceById(services, booking.serviceId);
                    return (
                      <button
                        key={booking.id}
                        type="button"
                        className="calendar-slot-card"
                        onClick={() => onOpenBooking(booking)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                          <strong style={{ fontSize: '0.8rem', color: 'var(--accent-beige)' }}>
                            {booking.time}
                          </strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                            {booking.status}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>
                          {booking.customerName}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {service?.name}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card" style={{ display: 'grid', gap: '0.75rem' }}>
          {(() => {
            const iso = visibleDays[0];
            const dayBookings = bookings
              .filter((b) => b.date === iso)
              .sort((a, b) => a.time.localeCompare(b.time));

            if (dayBookings.length === 0) {
              return (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No hay reservas registradas para este día.
                </p>
              );
            }

            return dayBookings.map((booking) => {
              const service = getServiceById(services, booking.serviceId);
              return (
                <button
                  key={booking.id}
                  type="button"
                  className="calendar-slot-card"
                  style={{
                    padding: '0.9rem 1rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                  onClick={() => onOpenBooking(booking)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--accent-beige)', fontSize: '0.95rem' }}>
                      {booking.time} hs
                    </strong>
                    <div>
                      <div style={{ fontWeight: 600 }}>{booking.customerName}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {service?.name} ({service?.durationMinutes} min) · {booking.code}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </button>
              );
            });
          })()}
        </div>
      )}
    </div>
  );
}
