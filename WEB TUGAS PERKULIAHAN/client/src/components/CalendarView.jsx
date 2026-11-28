import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Users, User, Clock } from 'lucide-react';
import { getCourseColor, getTaskAlert } from '../utils/helpers';

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAYS_HEADER = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export default function CalendarView({ tasks = [], onEditTask, onSelectCourse }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const today = () => {
    setCurrentDate(new Date());
  };

  // Calendar calculations
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Day of week for 1st of month: 0=Sun, 1=Mon, ..., 6=Sat. Convert to Mon=0, Sun=6
  let startingDay = firstDayOfMonth.getDay() - 1;
  if (startingDay === -1) startingDay = 6;

  const totalDays = lastDayOfMonth.getDate();

  // Map tasks to days in this month
  const tasksByDay = {};
  tasks.forEach((task) => {
    if (!task.deadline) return;
    const d = new Date(task.deadline);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const dayNum = d.getDate();
      if (!tasksByDay[dayNum]) tasksByDay[dayNum] = [];
      tasksByDay[dayNum].push(task);
    }
  });

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayDate = now.getDate();

  // Generate cells
  const calendarCells = [];
  // Empty padding for days before the 1st
  for (let i = 0; i < startingDay; i++) {
    calendarCells.push({ empty: true, key: `empty-${i}` });
  }
  // Days of the month
  for (let day = 1; day <= totalDays; day++) {
    calendarCells.push({
      empty: false,
      day,
      isToday: isCurrentMonth && day === todayDate,
      tasks: tasksByDay[day] || [],
      key: `day-${day}`
    });
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Kalender Tenggat Waktu
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visualisasi kalender bulanan untuk melihat jadwal deadline tugas mandiri & kelompok.
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={today}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            Hari Ini
          </button>
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <button
              onClick={prevMonth}
              className="p-2 text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              title="Bulan Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 select-none">
              {MONTHS[month]} {year}
            </span>
            <button
              onClick={nextMonth}
              className="p-2 text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              title="Bulan Berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 text-center text-xs font-bold py-3 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400">
          {DAYS_HEADER.map((d, idx) => (
            <div key={d} className={idx >= 5 ? 'text-rose-500 dark:text-rose-400' : ''}>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800/60 border-b border-slate-100 dark:border-slate-800">
          {calendarCells.map((cell) => {
            if (cell.empty) {
              return (
                <div
                  key={cell.key}
                  className="min-h-[110px] bg-slate-50/30 dark:bg-slate-950/20 p-2"
                />
              );
            }

            return (
              <div
                key={cell.key}
                className={`min-h-[110px] p-2 transition flex flex-col justify-between ${
                  cell.isToday
                    ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                }`}
              >
                {/* Day Header */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      cell.isToday
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cell.day}
                  </span>

                  {cell.tasks.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-400">
                      {cell.tasks.length} tugas
                    </span>
                  )}
                </div>

                {/* Day Tasks List */}
                <div className="space-y-1 mt-1.5 flex-1 overflow-y-auto max-h-[85px]">
                  {cell.tasks.map((task) => {
                    const isKelompok = task.type === 'kelompok';
                    const isCompleted = task.status === 'completed';
                    const alert = getTaskAlert(task);
                    const isAlerting = ['overdue', 'urgent', 'soon'].includes(alert.level);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onEditTask(task)}
                        className={`p-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border truncate transition ${
                          isCompleted
                            ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 line-through'
                            : isAlerting
                            ? `${alert.pill} hover:scale-[1.02]`
                            : isKelompok
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-200 dark:border-purple-800 hover:scale-[1.02]'
                            : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:scale-[1.02]'
                        }`}
                        title={`${task.title} (${isKelompok ? 'Kelompok' : 'Mandiri'})`}
                      >
                        <div className="flex items-center gap-1">
                          {isKelompok ? <Users className="w-2.5 h-2.5 flex-shrink-0" /> : <User className="w-2.5 h-2.5 flex-shrink-0" />}
                          <span className="truncate">{task.title}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
