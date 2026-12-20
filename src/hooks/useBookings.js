import { useCallback, useEffect, useState } from 'react';
import {
  STORAGE_KEYS,
  loadAdminUnlocked,
  loadDemoState,
  resetDemoState,
  saveAdminUnlocked,
  saveDemoState,
} from '../services/storageService.js';
import { buildNewBooking } from '../services/bookingService.js';

export function useBookings() {
  const [state, setState] = useState(() => loadDemoState());
  const [adminUnlocked, setAdminUnlocked] = useState(() => loadAdminUnlocked());
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    saveDemoState(state);
  }, [state]);

  // Cross-tab synchronization via storage event
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === STORAGE_KEYS.STATE && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue);
          if (updated && updated.bookings && updated.services && updated.settings) {
            setState(updated);
          }
        } catch {
          // Ignore malformed external updates
        }
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const createBooking = useCallback(
    (draft) => {
      const createdBooking = buildNewBooking({
        bookings: state.bookings,
        services: state.services,
        settings: state.settings,
        draft,
      });

      setState((prev) => ({
        ...prev,
        bookings: [createdBooking, ...prev.bookings],
      }));

      addToast(`Reserva demo ${createdBooking.code} creada en memoria local.`, 'success');
      return createdBooking;
    },
    [state.bookings, state.services, state.settings, addToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId, nextStatus) => {
      let targetCode = '';
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((booking) => {
          if (booking.id !== bookingId) return booking;
          targetCode = booking.code;
          return { ...booking, status: nextStatus };
        }),
      }));
      if (targetCode) {
        addToast(`Reserva ${targetCode} actualizada a "${nextStatus}".`, 'success');
      }
    },
    [addToast]
  );

  const updateService = useCallback(
    (serviceId, patch) => {
      setState((prev) => ({
        ...prev,
        services: prev.services.map((service) =>
          service.id === serviceId ? { ...service, ...patch } : service
        ),
      }));
      addToast('Servicio de demostración actualizado.', 'info');
    },
    [addToast]
  );

  const createService = useCallback(
    (newService) => {
      const serviceRecord = {
        id: `srv-${Date.now()}`,
        name: newService.name.trim(),
        description: newService.description.trim(),
        durationMinutes: Number(newService.durationMinutes) || 30,
        price: Number(newService.price) || 0,
        active: Boolean(newService.active),
      };
      setState((prev) => ({
        ...prev,
        services: [...prev.services, serviceRecord],
      }));
      addToast(`Servicio "${serviceRecord.name}" agregado a la demo.`, 'success');
    },
    [addToast]
  );

  const updateSettings = useCallback(
    (nextSettings) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...nextSettings },
      }));
      addToast('Configuración local guardada.', 'success');
    },
    [addToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetDemoState();
    setState(fresh);
    addToast('Datos de demostración restablecidos al estado inicial.', 'info');
  }, [addToast]);

  const unlockAdmin = useCallback(() => {
    saveAdminUnlocked(true);
    setAdminUnlocked(true);
    addToast('Acceso al panel administrativo de demostración activado.', 'info');
  }, [addToast]);

  const lockAdmin = useCallback(() => {
    saveAdminUnlocked(false);
    setAdminUnlocked(false);
  }, []);

  return {
    services: state.services,
    bookings: state.bookings,
    settings: state.settings,
    adminUnlocked,
    toasts,
    dismissToast,
    addToast,
    createBooking,
    updateBookingStatus,
    updateService,
    createService,
    updateSettings,
    resetDemo: handleResetDemo,
    unlockAdmin,
    lockAdmin,
  };
}
