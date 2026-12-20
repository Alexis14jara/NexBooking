/**
 * Sample demo data for NexBooking.
 * Dates are computed relative to the user's current local day so the demo
 * always presents active upcoming and historical reservations.
 */

export function formatLocalIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDate(baseDate, offsetDays) {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + offsetDays);
  return copy;
}

export const BOOKING_STATUSES = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
};

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'demo@nexbooking.app',
  code: 'DEMO-2026',
};

export const INITIAL_SERVICES = [
  {
    id: 'srv-consulta',
    name: 'Consulta inicial',
    description:
      'Evaluación breve para conocer tus necesidades, resolver dudas iniciales y definir los próximos pasos.',
    durationMinutes: 30,
    price: 50000,
    active: true,
  },
  {
    id: 'srv-estandar',
    name: 'Sesión estándar',
    description:
      'Sesión completa de atención personalizada con diagnóstico detallado y plan de trabajo aplicado.',
    durationMinutes: 60,
    price: 100000,
    active: true,
  },
  {
    id: 'srv-extendida',
    name: 'Sesión extendida',
    description:
      'Espacio ampliado para casos integrales, revisión profunda o acompañamiento técnico sin apuros.',
    durationMinutes: 90,
    price: 150000,
    active: true,
  },
];

export const INITIAL_SETTINGS = {
  businessName: 'NexBooking Studio (Demo)',
  openingTime: '09:00',
  closingTime: '18:00',
  workingDays: [1, 2, 3, 4, 5, 6], // 0 = Domingo, 1 = Lunes ... 6 = Sábado
  slotInterval: 30,
};

export const SAMPLE_COMPARISON_METRICS = {
  label: 'vs. período anterior ficticio (muestra)',
  totalDelta: '+18%',
  confirmedDelta: '+12%',
  pendingDelta: '-5%',
  cancelledDelta: '-14%',
};

export function createInitialBookings(referenceDate = new Date()) {
  const day = (offset) => formatLocalIsoDate(addDaysToDate(referenceDate, offset));
  const created = (offset, hour = '10:15:00') =>
    `${formatLocalIsoDate(addDaysToDate(referenceDate, offset))}T${hour}`;

  return [
    {
      id: 'bk-001',
      code: 'NB-2026-001',
      customerName: 'Lucía Benítez',
      email: 'lucia.benitez@ejemplo.demo',
      phone: '+595 981 240 110',
      serviceId: 'srv-estandar',
      date: day(-3),
      time: '10:00',
      status: BOOKING_STATUSES.COMPLETED,
      createdAt: created(-6, '09:20:00'),
    },
    {
      id: 'bk-002',
      code: 'NB-2026-002',
      customerName: 'Martín Galeano',
      email: 'martin.galeano@ejemplo.demo',
      phone: '+595 982 315 480',
      serviceId: 'srv-consulta',
      date: day(-2),
      time: '11:30',
      status: BOOKING_STATUSES.COMPLETED,
      createdAt: created(-5, '14:10:00'),
    },
    {
      id: 'bk-003',
      code: 'NB-2026-003',
      customerName: 'Sofía Acosta',
      email: 'sofia.acosta@ejemplo.demo',
      phone: '+595 971 509 221',
      serviceId: 'srv-extendida',
      date: day(-1),
      time: '15:00',
      status: BOOKING_STATUSES.CANCELLED,
      createdAt: created(-4, '16:40:00'),
    },
    {
      id: 'bk-004',
      code: 'NB-2026-004',
      customerName: 'Diego Villalba',
      email: 'diego.villalba@ejemplo.demo',
      phone: '+595 985 602 904',
      serviceId: 'srv-estandar',
      date: day(0),
      time: '10:00',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: created(-3, '11:05:00'),
    },
    {
      id: 'bk-005',
      code: 'NB-2026-005',
      customerName: 'Camila Rojas',
      email: 'camila.rojas@ejemplo.demo',
      phone: '+595 981 774 330',
      serviceId: 'srv-consulta',
      date: day(0),
      time: '14:30',
      status: BOOKING_STATUSES.PENDING,
      createdAt: created(-2, '17:25:00'),
    },
    {
      id: 'bk-006',
      code: 'NB-2026-006',
      customerName: 'Mateo Paredes',
      email: 'mateo.paredes@ejemplo.demo',
      phone: '+595 991 812 045',
      serviceId: 'srv-extendida',
      date: day(1),
      time: '09:30',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: created(-2, '08:50:00'),
    },
    {
      id: 'bk-007',
      code: 'NB-2026-007',
      customerName: 'Valentina Ortiz',
      email: 'valentina.ortiz@ejemplo.demo',
      phone: '+595 984 190 672',
      serviceId: 'srv-estandar',
      date: day(1),
      time: '15:00',
      status: BOOKING_STATUSES.PENDING,
      createdAt: created(-1, '12:15:00'),
    },
    {
      id: 'bk-008',
      code: 'NB-2026-008',
      customerName: 'Sebastián Vera',
      email: 'sebastian.vera@ejemplo.demo',
      phone: '+595 972 440 819',
      serviceId: 'srv-consulta',
      date: day(2),
      time: '11:00',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: created(-1, '15:40:00'),
    },
    {
      id: 'bk-009',
      code: 'NB-2026-009',
      customerName: 'Lucía Benítez',
      email: 'lucia.benitez@ejemplo.demo',
      phone: '+595 981 240 110',
      serviceId: 'srv-extendida',
      date: day(3),
      time: '16:00',
      status: BOOKING_STATUSES.PENDING,
      createdAt: created(0, '09:10:00'),
    },
    {
      id: 'bk-010',
      code: 'NB-2026-010',
      customerName: 'Andrés Giménez',
      email: 'andres.gimenez@ejemplo.demo',
      phone: '+595 986 530 198',
      serviceId: 'srv-estandar',
      date: day(4),
      time: '10:30',
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: created(0, '10:30:00'),
    },
  ];
}
