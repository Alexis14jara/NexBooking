import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_STATUSES,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from '../src/data/mockData.js';
import {
  buildNewBooking,
  computeDashboardMetrics,
  deriveCustomersFromBookings,
  getAvailableSlotsForDate,
  validateCustomerForm,
} from '../src/services/bookingService.js';

test('getAvailableSlotsForDate blocks past dates and non-working days', () => {
  const pastSlots = getAvailableSlotsForDate({
    isoDate: '2026-12-18',
    serviceId: 'srv-consulta',
    services: INITIAL_SERVICES,
    bookings: [],
    settings: INITIAL_SETTINGS,
    todayIso: '2026-12-19',
  });
  assert.deepEqual(pastSlots, []);

  // 2026-12-20 is Sunday (day 0), excluded from INITIAL_SETTINGS.workingDays
  const sundaySlots = getAvailableSlotsForDate({
    isoDate: '2026-12-20',
    serviceId: 'srv-consulta',
    services: INITIAL_SERVICES,
    bookings: [],
    settings: INITIAL_SETTINGS,
    todayIso: '2026-12-19',
  });
  assert.deepEqual(sundaySlots, []);
});

test('getAvailableSlotsForDate blocks overlapping slots for active bookings and frees cancelled ones', () => {
  const bookings = [
    {
      id: 'b1',
      code: 'NB-2026-001',
      customerName: 'Ana Demo',
      email: 'ana@ejemplo.demo',
      phone: '+595 981 111 222',
      serviceId: 'srv-estandar', // 60 min at 10:00 -> occupies 10:00..11:00
      date: '2026-12-21',
      time: '10:00',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: '2026-12-19T10:00:00',
    },
    {
      id: 'b2',
      code: 'NB-2026-002',
      customerName: 'Luis Demo',
      email: 'luis@ejemplo.demo',
      phone: '+595 981 333 444',
      serviceId: 'srv-consulta', // 30 min at 14:00, but CANCELLED -> should remain available
      date: '2026-12-21',
      time: '14:00',
      status: BOOKING_STATUSES.CANCELLED,
      createdAt: '2026-12-19T10:05:00',
    },
  ];

  // For a 60-min service on 2026-12-21:
  // 09:30 (09:30..10:30) overlaps 10:00..11:00 -> blocked
  // 10:00 (10:00..11:00) overlaps -> blocked
  // 10:30 (10:30..11:30) overlaps -> blocked
  // 09:00 (09:00..10:00) does NOT overlap -> available
  // 11:00 (11:00..12:00) does NOT overlap -> available
  // 14:00 (cancelled) -> available
  const slots = getAvailableSlotsForDate({
    isoDate: '2026-12-21',
    serviceId: 'srv-estandar',
    services: INITIAL_SERVICES,
    bookings,
    settings: INITIAL_SETTINGS,
    todayIso: '2026-12-19',
  });

  assert.equal(slots.includes('09:00'), true);
  assert.equal(slots.includes('09:30'), false);
  assert.equal(slots.includes('10:00'), false);
  assert.equal(slots.includes('10:30'), false);
  assert.equal(slots.includes('11:00'), true);
  assert.equal(slots.includes('14:00'), true);
});

test('validateCustomerForm enforces required fields and format', () => {
  const invalid = validateCustomerForm({
    customerName: 'Al',
    email: 'not-an-email',
    phone: '123',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);

  const valid = validateCustomerForm({
    customerName: 'Carlos Demo',
    email: 'carlos@ejemplo.demo',
    phone: '+595 981 123 456',
  });
  assert.equal(valid.isValid, true);
});

test('buildNewBooking creates booking with sequential code and blocks subsequent availability', () => {
  const existing = [
    {
      id: 'bk-1',
      code: 'NB-2026-009',
      customerName: 'Sofía Demo',
      email: 'sofia@ejemplo.demo',
      phone: '+595 981 222 333',
      serviceId: 'srv-consulta',
      date: '2026-12-21',
      time: '09:00',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: '2026-12-19T09:00:00',
    },
  ];

  const created = buildNewBooking({
    bookings: existing,
    services: INITIAL_SERVICES,
    settings: INITIAL_SETTINGS,
    todayIso: '2026-12-19',
    draft: {
      serviceId: 'srv-consulta',
      date: '2026-12-21',
      time: '09:30',
      customerName: 'Prueba Usuario',
      email: 'prueba@ejemplo.demo',
      phone: '+595 981 555 666',
    },
  });

  assert.match(created.code, /^NB-\d{4}-010$/);
  assert.equal(created.status, BOOKING_STATUSES.PENDING);

  const remainingSlots = getAvailableSlotsForDate({
    isoDate: '2026-12-21',
    serviceId: 'srv-consulta',
    services: INITIAL_SERVICES,
    bookings: [...existing, created],
    settings: INITIAL_SETTINGS,
    todayIso: '2026-12-19',
  });
  assert.equal(remainingSlots.includes('09:30'), false);
});

test('deriveCustomersFromBookings and computeDashboardMetrics aggregate accurately', () => {
  const bookings = [
    {
      id: '1',
      code: 'NB-2026-001',
      customerName: 'Lucía Demo',
      email: 'lucia@ejemplo.demo',
      phone: '0981111222',
      serviceId: 'srv-consulta',
      date: '2026-12-21',
      time: '09:00',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: '2026-12-19T09:00:00',
    },
    {
      id: '2',
      code: 'NB-2026-002',
      customerName: 'Lucía Demo',
      email: 'lucia@ejemplo.demo',
      phone: '0981111222',
      serviceId: 'srv-estandar',
      date: '2026-12-22',
      time: '10:00',
      status: BOOKING_STATUSES.PENDING,
      createdAt: '2026-12-19T10:00:00',
    },
  ];

  const customers = deriveCustomersFromBookings(bookings);
  assert.equal(customers.length, 1);
  assert.equal(customers[0].totalBookings, 2);

  const metrics = computeDashboardMetrics(bookings, INITIAL_SERVICES, new Date(2026, 11, 21));
  assert.equal(metrics.total, 2);
  assert.equal(metrics.confirmed, 1);
  assert.equal(metrics.pending, 1);
  assert.equal(metrics.dailySeries.length, 7);
});
