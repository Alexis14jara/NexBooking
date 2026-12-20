import React, { useState } from 'react';
import { CalendarRange, LayoutDashboard } from 'lucide-react';
import { useBookings } from './hooks/useBookings.js';
import { BookingPage } from './pages/BookingPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';
import { LoginDemoPage } from './pages/LoginDemoPage.jsx';
import { ToastStack } from './components/ui/ToastStack.jsx';

export function App() {
  const [area, setArea] = useState('public'); // 'public' | 'admin'
  const [publicTab, setPublicTab] = useState('reservas'); // 'reservas' | 'servicios' | 'como-funciona'

  const {
    services,
    bookings,
    settings,
    adminUnlocked,
    toasts,
    dismissToast,
    createBooking,
    updateBookingStatus,
    updateService,
    createService,
    updateSettings,
    resetDemo,
    unlockAdmin,
    lockAdmin,
  } = useBookings();

  function handleNavigatePublic(tab) {
    setArea('public');
    setPublicTab(tab);
  }

  return (
    <div className="app-shell">
      {/* Main Top Navigation */}
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-group">
            <button
              type="button"
              className="brand-logo-btn"
              onClick={() => handleNavigatePublic('reservas')}
              aria-label="NexBooking inicio"
            >
              <img
                src="./logo.png"
                alt="NexBooking"
                className="brand-logo-img"
              />
            </button>
            <span className="demo-pill" title="Contenido de demostración con datos ficticios">
              <span className="demo-pill-dot" aria-hidden="true" />
              DEMO · Datos ficticios
            </span>
          </div>

          <nav className="area-switcher" aria-label="Área de la aplicación">
            <button
              type="button"
              className={`area-tab ${area === 'public' ? 'is-active' : ''}`}
              onClick={() => setArea('public')}
            >
              <CalendarRange size={16} aria-hidden="true" />
              Reservas
            </button>
            <button
              type="button"
              className={`area-tab ${area === 'admin' ? 'is-active' : ''}`}
              onClick={() => setArea('admin')}
            >
              <LayoutDashboard size={16} aria-hidden="true" />
              Administración
            </button>
          </nav>
        </div>

        {/* Public Sub-navigation */}
        {area === 'public' && (
          <div className="public-subnav">
            <div className="container public-subnav-inner">
              <nav className="subnav-links" aria-label="Navegación pública">
                <button
                  type="button"
                  className={`subnav-link ${publicTab === 'reservas' ? 'is-active' : ''}`}
                  onClick={() => setPublicTab('reservas')}
                >
                  Reservas
                </button>
                <button
                  type="button"
                  className={`subnav-link ${publicTab === 'servicios' ? 'is-active' : ''}`}
                  onClick={() => setPublicTab('servicios')}
                >
                  Servicios
                </button>
                <button
                  type="button"
                  className={`subnav-link ${publicTab === 'como-funciona' ? 'is-active' : ''}`}
                  onClick={() => setPublicTab('como-funciona')}
                >
                  Cómo funciona
                </button>
              </nav>
              <span className="subnav-tagline">
                A NovinhoDev demo project · Reservations made simple.
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      {area === 'public' ? (
        <BookingPage
          publicTab={publicTab}
          onChangePublicTab={setPublicTab}
          services={services}
          bookings={bookings}
          settings={settings}
          onCreateBooking={createBooking}
          onGoToAdmin={() => setArea('admin')}
        />
      ) : adminUnlocked ? (
        <AdminPage
          services={services}
          bookings={bookings}
          settings={settings}
          onUpdateBookingStatus={updateBookingStatus}
          onUpdateService={updateService}
          onCreateService={createService}
          onUpdateSettings={updateSettings}
          onResetDemo={resetDemo}
          onLockAdmin={lockAdmin}
        />
      ) : (
        <LoginDemoPage onEnterDemo={unlockAdmin} />
      )}

      {/* Footer */}
      <footer className="app-footer">
        <div className="container footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <img src="./logo.png" alt="NexBooking" style={{ height: 18, width: 'auto', opacity: 0.9 }} />
            <span>· Reservations made simple.</span>
          </div>
          <div>
            A NovinhoDev demo project · Simulación local en navegador (no genera reservas reales)
          </div>
        </div>
      </footer>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
