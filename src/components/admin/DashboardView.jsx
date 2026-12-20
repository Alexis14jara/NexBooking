import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Clock3,
  Layers,
  XOctagon,
} from 'lucide-react';
import { BOOKING_STATUSES, SAMPLE_COMPARISON_METRICS } from '../../data/mockData.js';
import {
  computeDashboardMetrics,
  formatIsoDateReadable,
  getServiceById,
} from '../../services/bookingService.js';
import { StatusBadge } from '../ui/StatusBadge.jsx';

export function DashboardView({ bookings, services, onOpenBooking, onNavigateTab }) {
  const metrics = useMemo(
    () => computeDashboardMetrics(bookings, services),
    [bookings, services]
  );

  const maxDayCount = Math.max(1, ...metrics.dailySeries.map((d) => d.total));
  const totalForPercent = Math.max(1, metrics.total);

  const statusDistribution = [
    {
      label: BOOKING_STATUSES.CONFIRMED,
      count: metrics.confirmed,
      color: 'var(--status-confirmed-text)',
    },
    {
      label: BOOKING_STATUSES.PENDING,
      count: metrics.pending,
      color: 'var(--accent-beige)',
    },
    {
      label: BOOKING_STATUSES.COMPLETED,
      count: metrics.completed,
      color: 'var(--text-secondary)',
    },
    {
      label: BOOKING_STATUSES.CANCELLED,
      count: metrics.cancelled,
      color: 'var(--status-cancelled-text)',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* KPI Cards */}
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-label">
            <span>Total de reservas</span>
            <Layers size={16} color="var(--accent-beige)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{metrics.total}</div>
          <div className="kpi-delta">
            {SAMPLE_COMPARISON_METRICS.totalDelta} {SAMPLE_COMPARISON_METRICS.label}
          </div>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Pendientes</span>
            <Clock3 size={16} color="var(--accent-beige)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{metrics.pending}</div>
          <div className="kpi-delta">
            {SAMPLE_COMPARISON_METRICS.pendingDelta} {SAMPLE_COMPARISON_METRICS.label}
          </div>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Confirmadas</span>
            <CalendarCheck size={16} color="var(--status-confirmed-text)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{metrics.confirmed}</div>
          <div className="kpi-delta">
            {SAMPLE_COMPARISON_METRICS.confirmedDelta} {SAMPLE_COMPARISON_METRICS.label}
          </div>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Canceladas</span>
            <XOctagon size={16} color="var(--status-cancelled-text)" aria-hidden="true" />
          </div>
          <div className="kpi-value">{metrics.cancelled}</div>
          <div className="kpi-delta">
            {SAMPLE_COMPARISON_METRICS.cancelledDelta} {SAMPLE_COMPARISON_METRICS.label}
          </div>
        </article>
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid">
        <section className="surface-card" aria-labelledby="chart-daily-title">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <h2 id="chart-daily-title" style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                Reservas por día (ventana de 7 días)
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Incluye reservas de muestra y las creadas durante tu sesión
              </p>
            </div>
            <BarChart3 size={18} color="var(--accent-beige)" aria-hidden="true" />
          </div>

          <div className="bar-chart" role="img" aria-label="Gráfico de barras de reservas por día">
            {metrics.dailySeries.map((item) => {
              const heightPct = item.total > 0 ? Math.max(12, Math.round((item.total / maxDayCount) * 100)) : 0;
              return (
                <div key={item.date} className="bar-col">
                  <span className="bar-count">{item.total}</span>
                  <div className="bar-track" title={`${item.date}: ${item.total} reservas`}>
                    <div
                      className="bar-fill"
                      style={{
                        height: `${heightPct}%`,
                        opacity: item.isToday ? 1 : 0.72,
                      }}
                    />
                  </div>
                  <span
                    className="bar-label"
                    style={{ color: item.isToday ? 'var(--accent-beige)' : undefined }}
                  >
                    {item.isToday ? 'Hoy' : item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card" aria-labelledby="dist-title" style={{ display: 'grid', gap: '1.25rem' }}>
          <div>
            <h2 id="dist-title" style={{ fontSize: '1.05rem', fontWeight: 600 }}>
              Distribución por estado
            </h2>
            <div style={{ display: 'grid', gap: '0.65rem', marginTop: '0.9rem' }}>
              {statusDistribution.map((row) => {
                const pct = Math.round((row.count / totalForPercent) * 100);
                return (
                  <div key={row.label} style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                      <span style={{ fontWeight: 600 }}>
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        backgroundColor: 'var(--bg-main)',
                        borderRadius: 'var(--radius-full)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          backgroundColor: row.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.65rem' }}>
              Servicios más reservados
            </h3>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {metrics.serviceCounts.map((srv) => (
                <div
                  key={srv.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.84rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {srv.name} ({srv.durationMinutes} min)
                  </span>
                  <span className="badge badge-neutral">{srv.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Upcoming bookings */}
      <section className="surface-card" aria-labelledby="upcoming-title">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 id="upcoming-title" style={{ fontSize: '1.05rem', fontWeight: 600 }}>
              Próximas reservas
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Acceso rápido para revisar, confirmar o completar citas activas
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigateTab('reservas')}
          >
            Ver todas <ArrowRight size={14} />
          </button>
        </div>

        {metrics.upcomingBookings.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            No hay próximas reservas pendientes o confirmadas.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {metrics.upcomingBookings.map((booking) => {
              const service = getServiceById(services, booking.serviceId);
              return (
                <div
                  key={booking.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.85rem 1rem',
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'grid', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{booking.customerName}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--accent-beige)' }}>
                        {booking.code}
                      </span>
                      <StatusBadge status={booking.status} />
                    </div>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {service?.name || 'Servicio'} · {formatIsoDateReadable(booking.date)} ·{' '}
                      {booking.time} hs
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenBooking(booking)}
                  >
                    Ver detalle
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
