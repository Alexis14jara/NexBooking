import React, { useState } from 'react';
import {
  Briefcase,
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  Lock,
  RotateCcw,
  Settings,
  Users,
} from 'lucide-react';
import { DashboardView } from '../components/admin/DashboardView.jsx';
import { BookingsView } from '../components/admin/BookingsView.jsx';
import { CalendarView } from '../components/admin/CalendarView.jsx';
import { ServicesView } from '../components/admin/ServicesView.jsx';
import { CustomersView } from '../components/admin/CustomersView.jsx';
import { SettingsView } from '../components/admin/SettingsView.jsx';
import { BookingDetailModal } from '../components/admin/BookingDetailModal.jsx';

const ADMIN_TABS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'reservas', label: 'Reservas', icon: ListChecks },
  { id: 'calendario', label: 'Calendario', icon: CalendarDays },
  { id: 'servicios', label: 'Servicios', icon: Briefcase },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'ajustes', label: 'Ajustes', icon: Settings },
];

export function AdminPage({
  services,
  bookings,
  settings,
  onUpdateBookingStatus,
  onUpdateService,
  onCreateService,
  onUpdateSettings,
  onResetDemo,
  onLockAdmin,
}) {
  const [activeTab, setActiveTab] = useState('resumen');
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [customerSearchSeed, setCustomerSearchSeed] = useState('');

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) || null;
  const activeTabMeta = ADMIN_TABS.find((t) => t.id === activeTab) || ADMIN_TABS[0];

  function handleInspectCustomerBookings(email) {
    setCustomerSearchSeed(email);
    setActiveTab('reservas');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Navegación administrativa">
        <nav className="admin-nav-list">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                className={`admin-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  if (tab.id !== 'reservas') setCustomerSearchSeed('');
                  setActiveTab(tab.id);
                }}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResetDemo}>
            <RotateCcw size={14} /> Restablecer demo
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onLockAdmin}>
            <Lock size={14} /> Cerrar acceso demo
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <div className="admin-header-bar">
          <div>
            <h1 className="section-heading" style={{ fontSize: '1.5rem' }}>
              {activeTabMeta.label}
            </h1>
            <p className="section-subheading">
              {settings.businessName} · Panel simulado con datos locales
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onResetDemo}>
              <RotateCcw size={14} /> Restablecer demo
            </button>
          </div>
        </div>

        {activeTab === 'resumen' && (
          <DashboardView
            bookings={bookings}
            services={services}
            onOpenBooking={(booking) => setSelectedBookingId(booking.id)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'reservas' && (
          <BookingsView
            key={customerSearchSeed || 'default-bookings-view'}
            bookings={bookings}
            services={services}
            initialSearch={customerSearchSeed}
            onOpenBooking={(booking) => setSelectedBookingId(booking.id)}
            onUpdateStatus={onUpdateBookingStatus}
          />
        )}

        {activeTab === 'calendario' && (
          <CalendarView
            bookings={bookings}
            services={services}
            onOpenBooking={(booking) => setSelectedBookingId(booking.id)}
          />
        )}

        {activeTab === 'servicios' && (
          <ServicesView
            services={services}
            onUpdateService={onUpdateService}
            onCreateService={onCreateService}
          />
        )}

        {activeTab === 'clientes' && (
          <CustomersView
            bookings={bookings}
            onInspectCustomerBookings={handleInspectCustomerBookings}
          />
        )}

        {activeTab === 'ajustes' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onResetDemo={onResetDemo}
          />
        )}
      </main>

      <BookingDetailModal
        booking={selectedBooking}
        services={services}
        onClose={() => setSelectedBookingId(null)}
        onUpdateStatus={(id, status) => {
          onUpdateBookingStatus(id, status);
        }}
      />
    </div>
  );
}
