import React from 'react';
import {
  GraduationCap, Plus, Search, Sun, Moon, Database,
  CheckSquare, BookOpen, Menu, LogOut
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import { useAuth } from '../auth';

export default function Navbar({
  darkMode,
  setDarkMode,
  onOpenTaskModal,
  onOpenCourseModal,
  onOpenBackupModal,
  searchQuery,
  setSearchQuery,
  onToggleSidebar,
  tasks = [],
  onOpenTask,
  onViewAllTasks
}) {
  const auth = useAuth();
  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 cursor-pointer select-none">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-600 bg-clip-text text-transparent">
                TugasKuliah
              </span>
              <span className="hidden sm:inline-block ml-1.5 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
                Mahasiswa
              </span>
            </div>
          </div>
        </div>

        {/* Center: Global Search Input */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari tugas, materi, atau mata kuliah..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 border text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2">
          {/* Quick Add Task */}
          <button
            onClick={onOpenTaskModal}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-500/30 transition active:scale-95"
            title="Tambah Tugas Baru"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Tambah Tugas</span>
          </button>

          {/* Quick Add Course */}
          <button
            onClick={onOpenCourseModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-medium transition active:scale-95"
            title="Tambah Mata Kuliah Baru"
          >
            <BookOpen className="w-4 h-4" />
            <span>Matkul</span>
          </button>

          {/* Backup Button */}
          <button
            onClick={onOpenBackupModal}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Cadangan Data (Backup / Restore)"
          >
            <Database className="w-4 h-4" />
          </button>

          {/* Pengingat tugas (lonceng) */}
          <NotificationBell tasks={tasks} onOpenTask={onOpenTask} onViewAllTasks={onViewAllTasks} />

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-slate-500 hover:text-amber-500 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Akun & Logout */}
          {auth && (
            <div className="flex items-center gap-1 pl-2 ml-1 border-l border-slate-200 dark:border-slate-800">
              <span className="hidden md:inline text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-[100px] truncate" title={auth.user}>
                {auth.user}
              </span>
              <button
                onClick={auth.logout}
                className="p-2 rounded-xl text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Keluar (Logout)"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
