import React from 'react';
import { AlarmClock, AlertTriangle, Clock, CircleDashed } from 'lucide-react';
import { getTaskAlert } from '../utils/helpers';

const ICONS = {
  overdue: AlertTriangle,
  urgent: AlarmClock,
  soon: Clock,
  pending: CircleDashed
};

// Lencana warna: merah = terlewat, oranye = < 24 jam, kuning = <= 3 hari, biru = belum selesai
export default function TaskAlertBadge({ task, className = '' }) {
  const alert = getTaskAlert(task);
  if (alert.level === 'done') return null;

  const Icon = ICONS[alert.level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border ${alert.pill} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {alert.label}
    </span>
  );
}
