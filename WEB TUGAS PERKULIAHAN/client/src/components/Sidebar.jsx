import React from 'react';
import {
  LayoutDashboard, BookOpen, CheckSquare, BookMarked,
  Calendar, Users, User, ChevronRight, Plus
} from 'lucide-react';
import { getCourseColor } from '../utils/helpers';

export default function Sidebar({
  activeTab,
  setActiveTab,
  courses = [],
  selectedCourseId,
  onSelectCourse,
  onOpenCourseModal,
  sidebarOpen,
  setSidebarOpen,
  stats = {}
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'courses',
      label: 'Mata Kuliah',
      icon: BookOpen,
      badge: courses.length
    },
    {
      id: 'tasks',
      label: 'Semua Tugas',
      icon: CheckSquare,
      badge: stats.upcomingCount ? `${stats.upcomingCount} aktif` : null,
      badgeColor: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
    },
    {
      id: 'materials',
      label: 'Materi Kuliah',
      icon: BookMarked,
      badge: stats.totalMaterials || null
    },
    {
      id: 'calendar',
      label: 'Kalender Deadline',
      icon: Calendar,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        {/* Navigation Items */}
        <div className="p-4 space-y-1 overflow-y-auto flex-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 py-1.5">
            Menu Utama
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !selectedCourseId;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onSelectCourse(null);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      item.badgeColor || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Courses Section with direct links */}
          <div className="pt-5 pb-2">
            <div className="flex items-center justify-between px-3 py-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Mata Kuliah ({courses.length})
              </span>
              <button
                onClick={onOpenCourseModal}
                className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Tambah Mata Kuliah"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-0.5 mt-1">
              {courses.map((course) => {
                const color = getCourseColor(course.color);
                const isSelected = selectedCourseId === course.id;

                return (
                  <button
                    key={course.id}
                    onClick={() => {
                      onSelectCourse(course.id);
                      if (window.innerWidth < 1024) setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition group ${
                      isSelected
                        ? 'bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className={`w-2.5 h-2.5 rounded-full ${color.dot} flex-shrink-0`} />
                      <span className="truncate">{course.name}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isSelected ? 'translate-x-0.5 text-indigo-600' : 'opacity-0 group-hover:opacity-100'}`} />
                  </button>
                );
              })}

              {courses.length === 0 && (
                <div className="px-3 py-3 text-center text-xs text-slate-400 italic">
                  Belum ada mata kuliah
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer info: Semester badge */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Status Tugas:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {stats.totalCompleted || 0} / {stats.totalTasks || 0} Selesai
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${stats.totalTasks ? Math.round(((stats.totalCompleted || 0) / stats.totalTasks) * 100) : 0}%`
              }}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
