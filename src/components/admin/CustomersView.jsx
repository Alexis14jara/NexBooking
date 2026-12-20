import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { deriveCustomersFromBookings, formatIsoDateReadable } from '../../services/bookingService.js';
import { EmptyState } from '../ui/EmptyState.jsx';

export function CustomersView({ bookings, onInspectCustomerBookings }) {
  const [query, setQuery] = useState('');

  const customers = useMemo(() => deriveCustomersFromBookings(bookings), [bookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, query]);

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
          gap: '1rem',
        }}
      >
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Listado derivado automáticamente de las reservas registradas (sin duplicar entidades).
        </p>
        <div style={{ position: 'relative', minWidth: 'min(280px, 100%)' }}>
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
            type="search"
            className="field-input"
            style={{ paddingLeft: 36, minHeight: 38 }}
            placeholder="Buscar cliente de muestra..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar clientes"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No se encontraron clientes"
          description="Limpia la búsqueda para volver a ver los clientes derivados de las reservas."
          actionLabel="Limpiar búsqueda"
          onAction={() => setQuery('')}
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Contacto</th>
                  <th>Reservas</th>
                  <th>Última cita</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cust) => (
                  <tr key={cust.id}>
                    <td style={{ fontWeight: 600 }}>{cust.name}</td>
                    <td>
                      <div>{cust.email}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {cust.phone}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {cust.totalBookings} total ({cust.activeBookings} activas)
                      </span>
                    </td>
                    <td>{formatIsoDateReadable(cust.lastBookingDate)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onInspectCustomerBookings(cust.email)}
                      >
                        Ver reservas
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards-list">
            {filtered.map((cust) => (
              <article key={cust.id} className="mobile-booking-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{cust.name}</strong>
                  <span className="badge badge-neutral">{cust.totalBookings} reservas</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {cust.email} · {cust.phone}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Última cita: {formatIsoDateReadable(cust.lastBookingDate)}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onInspectCustomerBookings(cust.email)}
                >
                  Ver reservas
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
