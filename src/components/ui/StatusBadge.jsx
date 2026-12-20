import React from 'react';
import { BOOKING_STATUSES } from '../../data/mockData.js';

const STATUS_CLASS_MAP = {
  [BOOKING_STATUSES.PENDING]: 'badge-pending',
  [BOOKING_STATUSES.CONFIRMED]: 'badge-confirmed',
  [BOOKING_STATUSES.COMPLETED]: 'badge-completed',
  [BOOKING_STATUSES.CANCELLED]: 'badge-cancelled',
};

export function StatusBadge({ status }) {
  const badgeClass = STATUS_CLASS_MAP[status] || 'badge-neutral';
  return <span className={`badge ${badgeClass}`}>{status}</span>;
}
