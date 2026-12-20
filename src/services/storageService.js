import {
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  createInitialBookings,
} from '../data/mockData.js';

export const STORAGE_KEYS = {
  STATE: 'nexbooking_demo_state_v1',
  ADMIN_ACCESS: 'nexbooking_demo_admin_unlocked',
};

export function createInitialDemoState() {
  return {
    services: INITIAL_SERVICES.map((service) => ({ ...service })),
    bookings: createInitialBookings(),
    settings: {
      ...INITIAL_SETTINGS,
      workingDays: [...INITIAL_SETTINGS.workingDays],
    },
  };
}

export function loadDemoState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.STATE);
    if (!raw) {
      const initial = createInitialDemoState();
      saveDemoState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.services) ||
      !Array.isArray(parsed.bookings) ||
      !parsed.settings
    ) {
      const initial = createInitialDemoState();
      saveDemoState(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function resetDemoState() {
  const fresh = createInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}

export function loadAdminUnlocked() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEYS.ADMIN_ACCESS) === 'true';
  } catch {
    return false;
  }
}

export function saveAdminUnlocked(unlocked) {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(STORAGE_KEYS.ADMIN_ACCESS, 'true');
    } else {
      window.sessionStorage.removeItem(STORAGE_KEYS.ADMIN_ACCESS);
    }
  } catch {
    // Ignore sessionStorage failures
  }
}
