import React, { useEffect } from 'react';
import { BellRing, X } from 'lucide-react';

// Popup pengingat di dalam halaman (pojok kanan bawah), hilang otomatis setelah 15 detik
export default function ReminderToast({ toast, onClose, onView }) {
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(onClose, 15000);
    return () => clearTimeout(id);
  }, [toast, onClose]);

  if (!toast) return null;

  const hasOverdue = toast.overdueCount > 0;

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50">
      <div
        className={`rounded-2xl border shadow-2xl p-4 bg-white dark:bg-slate-900 ${
          hasOverdue
            ? 'border-red-300 dark:border-red-900'
            : 'border-orange-300 dark:border-orange-900'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
              hasOverdue
                ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                : 'bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400'
            }`}
          >
            <BellRing className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{toast.title}</h4>
            <ul className="mt-1 space-y-0.5">
              {toast.items.slice(0, 3).map((item) => (
                <li key={item.id} className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  • {item.title}
                  <span className="text-slate-400"> ({item.label})</span>
                </li>
              ))}
              {toast.items.length > 3 && (
                <li className="text-xs text-slate-400">+{toast.items.length - 3} tugas lainnya</li>
              )}
            </ul>
            <button
              onClick={onView}
              className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Lihat tugas →
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
