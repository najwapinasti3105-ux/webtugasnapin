// Helper for Indonesian dates and deadlines

export const COURSE_COLORS = {
  indigo: {
    name: 'Indigo',
    bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    border: 'border-indigo-200 dark:border-indigo-800',
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300',
    accent: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    ring: 'focus:ring-indigo-500',
    gradient: 'from-indigo-600 to-blue-600',
    dot: 'bg-indigo-500'
  },
  purple: {
    name: 'Ungu',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-800',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300',
    accent: 'bg-purple-600 hover:bg-purple-700 text-white',
    ring: 'focus:ring-purple-500',
    gradient: 'from-purple-600 to-pink-600',
    dot: 'bg-purple-500'
  },
  emerald: {
    name: 'Hijau Emerald',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
    accent: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    ring: 'focus:ring-emerald-500',
    gradient: 'from-emerald-600 to-teal-600',
    dot: 'bg-emerald-500'
  },
  amber: {
    name: 'Kuning Amber',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300',
    accent: 'bg-amber-600 hover:bg-amber-700 text-white',
    ring: 'focus:ring-amber-500',
    gradient: 'from-amber-500 to-orange-600',
    dot: 'bg-amber-500'
  },
  rose: {
    name: 'Merah Rose',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    border: 'border-rose-200 dark:border-rose-800',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
    accent: 'bg-rose-600 hover:bg-rose-700 text-white',
    ring: 'focus:ring-rose-500',
    gradient: 'from-rose-600 to-red-600',
    dot: 'bg-rose-500'
  },
  cyan: {
    name: 'Cyan',
    bg: 'bg-cyan-50 dark:bg-cyan-950/40',
    border: 'border-cyan-200 dark:border-cyan-800',
    badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/60 dark:text-cyan-300',
    accent: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    ring: 'focus:ring-cyan-500',
    gradient: 'from-cyan-600 to-blue-600',
    dot: 'bg-cyan-500'
  },
  blue: {
    name: 'Biru',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
    accent: 'bg-blue-600 hover:bg-blue-700 text-white',
    ring: 'focus:ring-blue-500',
    gradient: 'from-blue-600 to-indigo-600',
    dot: 'bg-blue-500'
  }
};

export function getCourseColor(colorKey) {
  return COURSE_COLORS[colorKey] || COURSE_COLORS.indigo;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'
];

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function formatDateTime(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;

  const dayName = DAY_NAMES[d.getDay()];
  const date = d.getDate();
  const month = MONTH_NAMES[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return `${dayName}, ${date} ${month} ${year} • ${hours}:${minutes}`;
}

export function formatDateShort(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;

  const date = d.getDate();
  const month = MONTH_NAMES[d.getMonth()];
  const year = d.getFullYear();
  return `${date} ${month} ${year}`;
}

export function getDeadlineInfo(dateInput, isCompleted = false) {
  if (!dateInput) {
    return { text: 'Tanpa deadline', status: 'normal', isOverdue: false };
  }

  const target = new Date(dateInput);
  if (isNaN(target.getTime())) {
    return { text: dateInput, status: 'normal', isOverdue: false };
  }

  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  const hours = String(target.getHours()).padStart(2, '0');
  const minutes = String(target.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;

  if (isCompleted) {
    return {
      text: `Selesai (${formatDateShort(target)})`,
      status: 'completed',
      isOverdue: false
    };
  }

  if (diffMs < 0) {
    const overdueDays = Math.abs(diffDays);
    const text = overdueDays === 0
      ? `Terlewat ${Math.abs(diffHours)} jam lalu`
      : `Terlewat ${overdueDays} hari lalu`;
    return {
      text,
      status: 'overdue',
      isOverdue: true,
      timeStr
    };
  }

  if (diffHours <= 12) {
    return {
      text: `Mendesak: Sisa ${diffHours} jam lagi (${timeStr})`,
      status: 'urgent',
      isOverdue: false,
      timeStr
    };
  }

  if (diffDays === 0 || (diffDays === 1 && target.getDate() === now.getDate())) {
    return {
      text: `Hari ini, jam ${timeStr}`,
      status: 'urgent',
      isOverdue: false,
      timeStr
    };
  }

  if (diffDays === 1 || (diffDays === 2 && target.getDate() === now.getDate() + 1)) {
    return {
      text: `Besok, jam ${timeStr}`,
      status: 'soon',
      isOverdue: false,
      timeStr
    };
  }

  if (diffDays <= 7) {
    return {
      text: `${diffDays} hari lagi (${DAY_NAMES[target.getDay()]})`,
      status: 'normal',
      isOverdue: false,
      timeStr
    };
  }

  return {
    text: formatDateShort(target),
    status: 'normal',
    isOverdue: false,
    timeStr
  };
}

export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export const CATEGORY_LABELS = {
  slide: { label: 'Slide Presentasi (PPT/PDF)', color: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300' },
  modul: { label: 'Modul / E-Book', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
  catatan: { label: 'Catatan Kuliah / Resume', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  video: { label: 'Rekaman Video / Zoom', color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
  link: { label: 'Link Referensi / Web', color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300' }
};

export const PRIORITY_CONFIG = {
  tinggi: {
    label: 'Prioritas Tinggi',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-900',
    dot: 'bg-red-500'
  },
  sedang: {
    label: 'Prioritas Sedang',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900',
    dot: 'bg-amber-500'
  },
  rendah: {
    label: 'Prioritas Rendah',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-400'
  }
};

export const STATUS_CONFIG = {
  todo: {
    label: 'Belum Mulai',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
    color: 'slate'
  },
  in_progress: {
    label: 'Sedang Dikerjakan',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    color: 'blue'
  },
  completed: {
    label: 'Sudah Selesai',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    color: 'emerald'
  }
};

// ===================== PENGINGAT & TANDA WARNA TUGAS ===================== //

function formatDuration(ms) {
  const abs = Math.abs(ms);
  const minutes = Math.max(1, Math.round(abs / 60000));
  if (minutes < 60) return `${minutes} menit`;
  const hours = Math.round(abs / 3600000);
  if (hours < 24) return `${hours} jam`;
  return `${Math.round(abs / 86400000)} hari`;
}

// Tingkat peringatan tugas berdasarkan kedekatan deadline.
// overdue = lewat deadline, urgent = <= 24 jam, soon = <= 3 hari,
// pending = belum selesai tapi masih lama, done = sudah selesai
const ALERT_STYLES = {
  overdue: {
    card: 'bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-900/70 border-l-red-500 shadow-sm',
    pill: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-300 dark:border-red-800',
    dot: 'bg-red-500',
    text: 'text-red-700 dark:text-red-300'
  },
  urgent: {
    card: 'bg-orange-50 dark:bg-orange-950/25 border-orange-200 dark:border-orange-900/70 border-l-orange-500 shadow-sm',
    pill: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300 dark:border-orange-800',
    dot: 'bg-orange-500',
    text: 'text-orange-700 dark:text-orange-300'
  },
  soon: {
    card: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60 border-l-amber-400',
    pill: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    dot: 'bg-amber-400',
    text: 'text-amber-700 dark:text-amber-300'
  },
  pending: {
    card: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 border-l-sky-400 hover:border-indigo-300 dark:hover:border-indigo-700',
    pill: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
    dot: 'bg-sky-400',
    text: 'text-sky-700 dark:text-sky-300'
  },
  done: {
    card: 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/60 border-l-emerald-500 opacity-80',
    pill: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300'
  }
};

export function getTaskAlert(task, now = new Date()) {
  if (!task || task.status === 'completed') {
    return { level: 'done', label: 'Selesai', ...ALERT_STYLES.done };
  }

  const target = task.deadline ? new Date(task.deadline) : null;
  if (!target || isNaN(target.getTime())) {
    return { level: 'pending', label: 'Belum selesai', ...ALERT_STYLES.pending };
  }

  const diff = target.getTime() - now.getTime();
  const DAY = 24 * 60 * 60 * 1000;

  if (diff < 0) {
    return { level: 'overdue', label: `Terlewat ${formatDuration(diff)}`, ...ALERT_STYLES.overdue };
  }
  if (diff <= DAY) {
    return { level: 'urgent', label: `Mendesak: ${formatDuration(diff)} lagi`, ...ALERT_STYLES.urgent };
  }
  if (diff <= 3 * DAY) {
    return { level: 'soon', label: `Segera: ${formatDuration(diff)} lagi`, ...ALERT_STYLES.soon };
  }
  return { level: 'pending', label: 'Belum selesai', ...ALERT_STYLES.pending };
}

// Kelompokkan tugas yang belum selesai untuk pengingat
export function getReminderGroups(tasks = [], now = new Date()) {
  const groups = { overdue: [], urgent: [], soon: [] };
  tasks.forEach((task) => {
    const alert = getTaskAlert(task, now);
    if (groups[alert.level]) groups[alert.level].push({ task, alert });
  });
  const byDeadline = (a, b) => new Date(a.task.deadline) - new Date(b.task.deadline);
  groups.overdue.sort(byDeadline);
  groups.urgent.sort(byDeadline);
  groups.soon.sort(byDeadline);
  return groups;
}
