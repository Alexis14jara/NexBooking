import { BOOKING_STATUSES, formatLocalIsoDate, addDaysToDate } from '../data/mockData.js';

export function timeToMinutes(timeStr) {
  const [hours, minutes] = String(timeStr).split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return 0;
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatGuarani(amount) {
  const num = Number(amount) || 0;
  return `Gs. ${num.toLocaleString('es-PY')}`;
}

export function formatIsoDateReadable(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDayLabel(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
  });
}

export function getServiceById(services, serviceId) {
  return services.find((service) => service.id === serviceId) || null;
}

/**
 * Checks whether a given YYYY-MM-DD string represents a valid working day
 * on or after todayIso.
 */
export function isWorkingDay(isoDate, settings, todayIso = formatLocalIsoDate(new Date())) {
  if (!isoDate || isoDate < todayIso) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dayOfWeek = new Date(y, m - 1, d).getDay();
  return Array.isArray(settings.workingDays) && settings.workingDays.includes(dayOfWeek);
}

/**
 * Computes available start times (HH:MM) for a date and service duration,
 * excluding slots that overlap with active (non-cancelled) bookings.
 */
export function getAvailableSlotsForDate({
  isoDate,
  serviceId,
  services,
  bookings,
  settings,
  todayIso = formatLocalIsoDate(new Date()),
  nowMinutes = null,
}) {
  if (!isWorkingDay(isoDate, settings, todayIso)) {
    return [];
  }

  const targetService = getServiceById(services, serviceId);
  if (!targetService || !targetService.active) {
    return [];
  }

  const duration = Number(targetService.durationMinutes) || 30;
  const openMins = timeToMinutes(settings.openingTime);
  const closeMins = timeToMinutes(settings.closingTime);
  const interval = Math.max(15, Number(settings.slotInterval) || 30);

  if (closeMins <= openMins || openMins + duration > closeMins) {
    return [];
  }

  const currentNowMins =
    nowMinutes !== null
      ? nowMinutes
      : (() => {
          const now = new Date();
          return now.getHours() * 60 + now.getMinutes();
        })();

  const serviceDurationMap = new Map(
    services.map((s) => [s.id, Number(s.durationMinutes) || 30])
  );

  // Active bookings on the selected date block their occupied time range
  const occupiedIntervals = bookings
    .filter(
      (booking) =>
        booking.date === isoDate && booking.status !== BOOKING_STATUSES.CANCELLED
    )
    .map((booking) => {
      const start = timeToMinutes(booking.time);
      const bookedDuration = serviceDurationMap.get(booking.serviceId) || 30;
      return { start, end: start + bookedDuration };
    });

  const slots = [];
  for (let slotStart = openMins; slotStart + duration <= closeMins; slotStart += interval) {
    if (isoDate === todayIso && slotStart <= currentNowMins) {
      continue;
    }

    const slotEnd = slotStart + duration;
    const overlaps = occupiedIntervals.some(
      (intervalObj) => slotStart < intervalObj.end && slotEnd > intervalObj.start
    );

    if (!overlaps) {
      slots.push(minutesToTime(slotStart));
    }
  }

  return slots;
}

export function validateCustomerForm(form) {
  const errors = {};
  const name = (form.customerName || '').trim();
  const email = (form.email || '').trim();
  const phone = (form.phone || '').trim();

  if (name.length < 3) {
    errors.customerName = 'Ingresa un nombre ficticio o de prueba (mínimo 3 caracteres).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    errors.email = 'Ingresa un correo electrónico con formato válido (ej. demo@ejemplo.com).';
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = 'Ingresa un teléfono de prueba válido (mínimo 7 dígitos).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateNextBookingCode(bookings) {
  const year = new Date().getFullYear();
  const maxNumber = bookings.reduce((max, item) => {
    const match = String(item.code || '').match(/NB-\d{4}-(\d+)/);
    if (!match) return max;
    const num = Number(match[1]);
    return num > max ? num : max;
  }, 0);

  return `NB-${year}-${String(maxNumber + 1).padStart(3, '0')}`;
}

export function buildNewBooking({
  bookings,
  services,
  settings,
  draft,
  todayIso = formatLocalIsoDate(new Date()),
  nowMinutes = null,
}) {
  const validation = validateCustomerForm(draft);
  if (!validation.isValid) {
    throw new Error('Completa correctamente los datos del cliente antes de confirmar.');
  }

  const availableSlots = getAvailableSlotsForDate({
    isoDate: draft.date,
    serviceId: draft.serviceId,
    services,
    bookings,
    settings,
    todayIso,
    nowMinutes,
  });

  if (!availableSlots.includes(draft.time)) {
    throw new Error('El horario seleccionado ya no está disponible. Elige otro horario.');
  }

  const code = generateNextBookingCode(bookings);
  return {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    customerName: draft.customerName.trim(),
    email: draft.email.trim(),
    phone: draft.phone.trim(),
    serviceId: draft.serviceId,
    date: draft.date,
    time: draft.time,
    status: BOOKING_STATUSES.PENDING,
    createdAt: new Date().toISOString().slice(0, 19),
  };
}

/**
 * Derives unique normalized customer records directly from bookings
 * to avoid duplicating customer data in state.
 */
export function deriveCustomersFromBookings(bookings) {
  const customerMap = new Map();

  const sortedByRecent = [...bookings].sort((a, b) =>
    `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)
  );

  for (const booking of sortedByRecent) {
    const key = String(booking.email || booking.customerName).trim().toLowerCase();
    if (!customerMap.has(key)) {
      customerMap.set(key, {
        id: `cust-${key}`,
        name: booking.customerName,
        email: booking.email,
        phone: booking.phone,
        totalBookings: 0,
        activeBookings: 0,
        lastBookingDate: booking.date,
      });
    }
    const entry = customerMap.get(key);
    entry.totalBookings += 1;
    if (booking.status !== BOOKING_STATUSES.CANCELLED) {
      entry.activeBookings += 1;
    }
    if (booking.date > entry.lastBookingDate) {
      entry.lastBookingDate = booking.date;
    }
  }

  return Array.from(customerMap.values()).sort((a, b) =>
    b.lastBookingDate.localeCompare(a.lastBookingDate)
  );
}

export function computeDashboardMetrics(bookings, services, referenceDate = new Date()) {
  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === BOOKING_STATUSES.PENDING).length;
  const confirmed = bookings.filter((b) => b.status === BOOKING_STATUSES.CONFIRMED).length;
  const completed = bookings.filter((b) => b.status === BOOKING_STATUSES.COMPLETED).length;
  const cancelled = bookings.filter((b) => b.status === BOOKING_STATUSES.CANCELLED).length;

  const serviceCounts = services.map((service) => ({
    id: service.id,
    name: service.name,
    durationMinutes: service.durationMinutes,
    count: bookings.filter((b) => b.serviceId === service.id).length,
  })).sort((a, b) => b.count - a.count);

  // 7-day window centered around today (-2 days to +4 days)
  const dailySeries = [];
  for (let offset = -2; offset <= 4; offset += 1) {
    const dateIso = formatLocalIsoDate(addDaysToDate(referenceDate, offset));
    const dayBookings = bookings.filter((b) => b.date === dateIso);
    dailySeries.push({
      date: dateIso,
      label: formatShortDayLabel(dateIso),
      isToday: offset === 0,
      total: dayBookings.length,
      active: dayBookings.filter((b) => b.status !== BOOKING_STATUSES.CANCELLED).length,
    });
  }

  const todayIso = formatLocalIsoDate(referenceDate);
  const upcomingBookings = [...bookings]
    .filter(
      (b) =>
        b.date >= todayIso &&
        (b.status === BOOKING_STATUSES.PENDING || b.status === BOOKING_STATUSES.CONFIRMED)
    )
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 5);

  return {
    total,
    pending,
    confirmed,
    completed,
    cancelled,
    serviceCounts,
    dailySeries,
    upcomingBookings,
  };
}
