import React, { useMemo, useState } from 'react';
import { Check, Eye, RotateCcw, Search, X } from 'lucide-react';
import { BOOKING_STATUSES } from '../../data/mockData.js';
import { formatIsoDateReadable, getServiceById } from '../../services/bookingService.js';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

export function BookingsView({
  bookings,
  services,
  initialSearch = '',
  onOpenBooking,
  onUpdateStatus,
}) {
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('booking_desc');

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...bookings]
      .filter((item) => {
        if (query) {
          const matchCode = item.code.toLowerCase().includes(query);
          const matchName = item.customerName.toLowerCase().includes(query);
          const matchEmail = item.email.toLowerCase().includes(query);
          if (!matchCode && !matchName && !matchEmail) return false;
        }
        if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        if (serviceFilter !== 'ALL' && item.serviceId !== serviceFilter) return false;
        if (dateFrom && item.date < dateFrom) return false;
        if (dateTo && item.date > dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'booking_asc') {
          return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
        }
        if (sortBy === 'booking_desc') {
          return `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`);
        }
        if (sortBy === 'created_asc') {
          return a.createdAt.localeCompare(b.createdAt);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [bookings, search, statusFilter, serviceFilter, dateFrom, dateTo, sortBy]);

  function clearFilters() {
    setSearch('');
    setStatusFilter('ALL');
    setServiceFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setSortBy('booking_desc');
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {/* Filters */}
      <div className="filters-bar">
        <div className="field-group">
          <label htmlFor="booking-search" className="field-label">
            Buscar (código, nombre o correo)
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            />
            <input
              id="booking-search"
              type="search"
              className="field-input"
              style={{ paddingLeft: 36 }}
              placeholder="Ej. NB-2026-004 o Lucía"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="filter-status" className="field-label">
            Estado
          </label>
          <select
            id="filter-status"
            className="field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Todos</option>
            {Object.values(BOOKING_STATUSES).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="filter-service" className="field-label">
            Servicio
          </label>
          <select
            id="filter-service"
            className="field-select"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
          >
            <option value="ALL">Todos</option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="filter-from" className="field-label">
            Desde fecha
          </label>
          <input
            id="filter-from"
            type="date"
            className="field-input"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="filter-to" className="field-label">
            Hasta fecha
          </label>
          <input
            id="filter-to"
            type="date"
            className="field-input"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
      </div>

      {/* Sort & Result Counter */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Mostrando <strong style={{ color: 'var(--text-primary)' }}>{filteredBookings.length}</strong> de{' '}
          {bookings.length} reservas de demostración
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <label htmlFor="sort-bookings" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Ordenar por:
          </label>
          <select
            id="sort-bookings"
            className="field-select"
            style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: '0.84rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="booking_desc">Fecha de reserva (recientes)</option>
            <option value="booking_asc">Fecha de reserva (próximas/antiguas)</option>
            <option value="created_desc">Fecha de creación (recientes)</option>
            <option value="created_asc">Fecha de creación (antiguas)</option>
          </select>

          {(search || statusFilter !== 'ALL' || serviceFilter !== 'ALL' || dateFrom || dateTo) && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <RotateCcw size={14} /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          title="No hay reservas con esos filtros"
          description="Prueba ajustando la búsqueda o limpia los filtros activos para ver todas las reservas de ejemplo."
          actionLabel="Limpiar filtros"
          onAction={clearFilters}
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>Servicio</th>
                  <th>Fecha y hora</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const service = getServiceById(services, booking.serviceId);
                  return (
                    <tr key={booking.id}>
                      <td>
                        <strong style={{ color: 'var(--accent-beige)', fontSize: '0.84rem' }}>
                          {booking.code}
                        </strong>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{booking.customerName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {booking.email}
                        </div>
                      </td>
                      <td>
                        <div>{service?.name || 'Servicio'}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {service ? `${service.durationMinutes} min` : '—'}
                        </div>
                      </td>
                      <td>
                        <div>{formatIsoDateReadable(booking.date)}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {booking.time} hs
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onOpenBooking(booking)}
                            title="Ver detalle"
                          >
                            <Eye size={14} /> Detalle
                          </button>
                          {booking.status === BOOKING_STATUSES.PENDING && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                onUpdateStatus(booking.id, BOOKING_STATUSES.CONFIRMED)
                              }
                              title="Confirmar reserva"
                            >
                              <Check size={14} /> Confirmar
                            </button>
                          )}
                          {booking.status === BOOKING_STATUSES.CONFIRMED && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                onUpdateStatus(booking.id, BOOKING_STATUSES.COMPLETED)
                              }
                            >
                              Completar
                            </button>
                          )}
                          {booking.status !== BOOKING_STATUSES.CANCELLED &&
                            booking.status !== BOOKING_STATUSES.COMPLETED && (
                              <button
                                type="button"
                                className="btn btn-danger-ghost btn-sm"
                                onClick={() =>
                                  onUpdateStatus(booking.id, BOOKING_STATUSES.CANCELLED)
                                }
                                title="Cancelar reserva"
                              >
                                <X size={14} />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="mobile-cards-list">
            {filteredBookings.map((booking) => {
              const service = getServiceById(services, booking.serviceId);
              return (
                <article key={booking.id} className="mobile-booking-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ color: 'var(--accent-beige)', fontSize: '0.86rem' }}>
                      {booking.code}
                    </strong>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{booking.customerName}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {booking.email} · {booking.phone}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{service?.name}</strong> (
                    {service?.durationMinutes} min) · {formatIsoDateReadable(booking.date)} ·{' '}
                    {booking.time} hs
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onOpenBooking(booking)}
                    >
                      Ver detalle
                    </button>
                    {booking.status === BOOKING_STATUSES.PENDING && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onUpdateStatus(booking.id, BOOKING_STATUSES.CONFIRMED)}
                      >
                        Confirmar
                      </button>
                    )}
                    {booking.status !== BOOKING_STATUSES.CANCELLED &&
                      booking.status !== BOOKING_STATUSES.COMPLETED && (
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onUpdateStatus(booking.id, BOOKING_STATUSES.CANCELLED)}
                        >
                          Cancelar
                        </button>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
