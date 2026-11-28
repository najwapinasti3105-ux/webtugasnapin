import React, { useEffect, useRef, useState } from 'react';
import { Bell, AlertTriangle, AlarmClock, Clock, CheckCircle2 } from 'lucide-react';
import { getReminderGroups, getDeadlineInfo } from '../utils/helpers';

const SECTIONS = [
  { key: 'overdue', title: 'Terlewat deadline', icon: AlertTriangle, color: 'text-red-600 dark:text-red-400' },
  { key: 'urgent', title: 'Kurang dari 24 jam', icon: AlarmClock, color: 'text-orange-600 dark:text-orange-400' },
  { key: 'soon', title: '3 hari ke depan', icon: Clock, color: 'text-amber-600 dark:text-amber-400' }
];

export default function NotificationBell({ tasks = [], onOpenTask, onViewAllTasks }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const groups = getReminderGroups(tasks);
  const total = groups.overdue.length + groups.urgent.length + groups.soon.length;
  const hasOverdue = groups.overdue.length > 0;
  const hasUrgent = groups.urgent.length > 0;
  const badgeColor = hasOverdue ? 'bg-red-500' : hasUrgent ? 'bg-orange-500' : 'bg-amber-500';

  return (
    <div ref={ref} className="sm:relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        title="Pengingat tugas"
      >
        <Bell className={`w-4 h-4 ${hasOverdue ? 'text-red-500' : ''}`} />
        {total > 0 && (
          <span
            className={`absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center ${badgeColor}`}
          >
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto top-[4.25rem] sm:top-full sm:right-0 sm:mt-2 sm:w-96 max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pengingat Tugas</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {total > 0 ? `${total} tugas belum selesai perlu perhatianmu` : 'Tidak ada tugas yang mendesak'}
            </p>
          </div>

          {total === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
              Semua aman! Tidak ada tugas yang terlewat atau mendekati deadline.
            </div>
          ) : (
            <div className="py-1">
              {SECTIONS.map(({ key, title, icon: Icon, color }) =>
                groups[key].length > 0 ? (
                  <div key={key} className="py-1">
                    <div className={`px-4 py-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {title} ({groups[key].length})
                    </div>
                    {groups[key].slice(0, 6).map(({ task, alert }) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          setOpen(false);
                          onOpenTask && onOpenTask(task);
                        }}
                        className="w-full text-left px-4 py-2 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                      >
                        <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${alert.dot}`} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {task.title}
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                            {task.course?.name || 'Mata kuliah'} • {getDeadlineInfo(task.deadline).text}
                          </span>
                        </span>
                      </button>
                    ))}
                    {groups[key].length > 6 && (
                      <div className="px-4 py-1 text-xs text-slate-400">
                        +{groups[key].length - 6} tugas lainnya
                      </div>
                    )}
                  </div>
                ) : null
              )}
            </div>
          )}

          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                setOpen(false);
                onViewAllTasks && onViewAllTasks();
              }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Lihat semua tugas →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
