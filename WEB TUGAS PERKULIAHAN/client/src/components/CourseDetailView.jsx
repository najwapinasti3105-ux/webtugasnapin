import React, { useState, useMemo } from 'react';
import {
  ArrowLeft, BookOpen, CheckSquare, BookMarked, Plus, Clock, User,
  Users, Mail, MapPin, Calendar, CheckCircle2, AlertCircle, FileText,
  Link as LinkIcon, Download, ExternalLink, Edit2, Trash2, Filter, Search
} from 'lucide-react';
import {
  getCourseColor, getDeadlineInfo, PRIORITY_CONFIG, STATUS_CONFIG,
  CATEGORY_LABELS, formatDateTime, getTaskAlert
} from '../utils/helpers';
import TaskAlertBadge from './TaskAlertBadge';

export default function CourseDetailView({
  course,
  onBack,
  onOpenTaskModal,
  onOpenMaterialModal,
  onEditCourse,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
  onToggleMemberChecklist,
  onEditMaterial,
  onDeleteMaterial
}) {
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'materials'
  const [taskTypeFilter, setTaskTypeFilter] = useState('all'); // 'all', 'mandiri', 'kelompok'
  const [taskStatusFilter, setTaskStatusFilter] = useState('all'); // 'all', 'todo', 'in_progress', 'completed'
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const color = getCourseColor(course?.color);

  const tasks = course?.tasks || [];
  const materials = course?.materials || [];

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchType = taskTypeFilter === 'all' || t.type === taskTypeFilter;
      const matchStatus = taskStatusFilter === 'all' || t.status === taskStatusFilter;
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.groupName && t.groupName.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchType && matchStatus && matchSearch;
    });
  }, [tasks, taskTypeFilter, taskStatusFilter, searchQuery]);

  // Filter materials
  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      const matchCategory =
        materialCategoryFilter === 'all' || m.category === materialCategoryFilter;
      const matchSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCategory && matchSearch;
    });
  }, [materials, materialCategoryFilter, searchQuery]);

  const mandiriTasksCount = tasks.filter((t) => t.type === 'mandiri').length;
  const kelompokTasksCount = tasks.filter((t) => t.type === 'kelompok').length;

  if (!course) return null;

  return (
    <div className="space-y-6 pb-16">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Mata Kuliah</span>
        </button>

        <button
          onClick={() => onEditCourse(course)}
          className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit Info Matkul</span>
        </button>
      </div>

      {/* Course Hero Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Color accent line */}
        <div className={`h-3 bg-gradient-to-r ${color.gradient}`} />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tracking-wider">
                  {course.code}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {course.credits} SKS • Semester {course.semester}
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${color.badge}`}>
                  {color.name}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {course.name}
              </h1>

              {course.description && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                  {course.description}
                </p>
              )}
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onOpenTaskModal(course.id)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Tugas</span>
              </button>
              <button
                onClick={() => onOpenMaterialModal(course.id)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Materi</span>
              </button>
            </div>
          </div>

          {/* Meta Details Grid: Lecturer, Time, Room */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
              <User className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                  {course.lecturer || 'Dosen Pengampu Belum Diatur'}
                </span>
                {course.lecturerContact && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                    {course.lecturerContact}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
              <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                  {course.day}, {course.time}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  Jadwal Tatap Muka
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40">
              <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                  {course.room || 'Ruangan Belum Diatur'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  Lokasi / Ruang Kelas
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation: TUGAS KULIAH vs MATERI KULIAH */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          {/* Tab Tugas */}
          <button
            onClick={() => {
              setActiveTab('tasks');
              setSearchQuery('');
            }}
            className={`flex items-center gap-2 px-5 py-3.5 border-b-2 font-bold text-sm transition relative ${
              activeTab === 'tasks'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Tugas Kuliah</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
                activeTab === 'tasks'
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {tasks.length}
            </span>
          </button>

          {/* Tab Materi */}
          <button
            onClick={() => {
              setActiveTab('materials');
              setSearchQuery('');
            }}
            className={`flex items-center gap-2 px-5 py-3.5 border-b-2 font-bold text-sm transition relative ${
              activeTab === 'materials'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Materi & Slide Kuliah</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
                activeTab === 'materials'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {materials.length}
            </span>
          </button>
        </div>
      </div>

      {/* ======================= TAB 1: TUGAS KULIAH ======================= */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {/* Sub-Filters: Mandiri vs Kelompok & Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            {/* Tipe selector: Semua, Tugas Mandiri, Tugas Kelompok */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              <button
                onClick={() => setTaskTypeFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  taskTypeFilter === 'all'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Semua Tugas ({tasks.length})
              </button>
              <button
                onClick={() => setTaskTypeFilter('mandiri')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  taskTypeFilter === 'mandiri'
                    ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Tugas Mandiri ({mandiriTasksCount})</span>
              </button>
              <button
                onClick={() => setTaskTypeFilter('kelompok')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  taskTypeFilter === 'kelompok'
                    ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Tugas Kelompok ({kelompokTasksCount})</span>
              </button>
            </div>

            {/* Status filter dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="todo">⚪ Belum Mulai</option>
                <option value="in_progress">🔵 Sedang Dikerjakan</option>
                <option value="completed">🟢 Sudah Selesai</option>
              </select>

              <button
                onClick={() => onOpenTaskModal(course.id)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tugas</span>
              </button>
            </div>
          </div>

          {/* Task List */}
          {filteredTasks.length > 0 ? (
            <div className="space-y-4">
              {filteredTasks.map((task) => {
                const deadlineInfo = getDeadlineInfo(task.deadline, task.status === 'completed');
                const alert = getTaskAlert(task);
                const isKelompok = task.type === 'kelompok';
                const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.sedang;
                const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo;

                const completedMembersCount = (task.groupMembers || []).filter((m) => m.done).length;
                const totalMembersCount = (task.groupMembers || []).length;

                return (
                  <div
                    key={task.id}
                    className={`p-5 rounded-2xl border border-l-4 transition-all ${alert.card}`}
                  >
                    <div className="space-y-4">
                      {/* Top Header of Task: Type, Priority, Status, and Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Tanda warna deadline (belum selesai) */}
                          <TaskAlertBadge task={task} />
                          {/* Type Pill */}
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 ${
                              isKelompok
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                            }`}
                          >
                            {isKelompok ? <Users className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                            <span>{isKelompok ? (task.groupName || 'Tugas Kelompok') : 'Tugas Mandiri'}</span>
                          </span>

                          {/* Priority Pill */}
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${priority.badge}`}>
                            {priority.label}
                          </span>

                          {/* Status Dropdown/Selector */}
                          <select
                            value={task.status}
                            onChange={(e) => onToggleTaskStatus(task.id, e.target.value)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none transition ${status.badge}`}
                          >
                            <option value="todo">⚪ Belum Mulai</option>
                            <option value="in_progress">🔵 Sedang Dikerjakan</option>
                            <option value="completed">🟢 Sudah Selesai</option>
                          </select>
                        </div>

                        {/* Edit & Delete Task */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEditTask(task)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Edit Tugas"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTask(task.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Hapus Tugas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h3
                          className={`text-base font-bold text-slate-900 dark:text-white ${
                            task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                          }`}
                        >
                          {task.title}
                        </h3>

                        {task.description && (
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* TUGAS KELOMPOK: Interactive Member Checklist Section */}
                      {isKelompok && task.groupMembers && task.groupMembers.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-purple-600" />
                              <span>Pembagian Tugas Anggota Kelompok</span>
                            </span>
                            <span className="font-semibold text-purple-700 dark:text-purple-300">
                              {completedMembersCount} dari {totalMembersCount} bagian selesai
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {task.groupMembers.map((member) => (
                              <div
                                key={member.id}
                                onClick={() => onToggleMemberChecklist(task.id, member.id)}
                                className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition select-none ${
                                  member.done
                                    ? 'bg-purple-100/70 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={member.done}
                                  onChange={() => {}}
                                  className="w-4 h-4 text-purple-600 rounded border-slate-300 dark:border-slate-600 focus:ring-purple-500 cursor-pointer pointer-events-none"
                                />
                                <div className="truncate flex-1">
                                  <span className={`font-medium ${member.done ? 'line-through opacity-70' : ''}`}>
                                    {member.name}
                                  </span>
                                  {member.role && (
                                    <span className="ml-1.5 text-[11px] opacity-75">
                                      ({member.role})
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Footer Row: Deadline Info, Attachments, Submission Link */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        {/* Deadline */}
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-medium ${
                            deadlineInfo.isOverdue
                              ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                              : deadlineInfo.status === 'urgent'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Deadline: {formatDateTime(task.deadline)} ({deadlineInfo.text})</span>
                        </div>

                        {/* Attachments & Submission Link */}
                        <div className="flex flex-wrap items-center gap-2">
                          {task.attachments && task.attachments.length > 0 && (
                            <div className="flex items-center gap-1.5">
                              {task.attachments.map((file, idx) => (
                                <a
                                  key={idx}
                                  href={file.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-600 transition"
                                  title="Unduh Lampiran Tugas"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span className="truncate max-w-[120px]">{file.fileName}</span>
                                </a>
                              ))}
                            </div>
                          )}

                          {task.submissionLink && (
                            <a
                              href={task.submissionLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Link Pengumpulan</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                <CheckSquare className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">
                Belum ada tugas pada kategori ini
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Tambahkan tugas mandiri atau tugas kelompok baru untuk mata kuliah ini.
              </p>
              <button
                onClick={() => onOpenTaskModal(course.id)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                + Tambah Tugas Sekarang
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================= TAB 2: MATERI KULIAH ======================= */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setMaterialCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  materialCategoryFilter === 'all'
                    ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Semua Kategori ({materials.length})
              </button>

              {Object.entries(CATEGORY_LABELS).map(([catKey, catVal]) => {
                const count = materials.filter((m) => m.category === catKey).length;
                return (
                  <button
                    key={catKey}
                    onClick={() => setMaterialCategoryFilter(catKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      materialCategoryFilter === catKey
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {catVal.label.split(' ')[0]} ({count})
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => onOpenMaterialModal(course.id)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Materi Baru</span>
            </button>
          </div>

          {/* Materials List */}
          {filteredMaterials.length > 0 ? (
            <div className="space-y-4">
              {filteredMaterials.map((mat) => {
                const cat = CATEGORY_LABELS[mat.category] || CATEGORY_LABELS.slide;

                return (
                  <div
                    key={mat.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-emerald-300 dark:hover:border-emerald-700 transition"
                  >
                    <div className="space-y-3">
                      {/* Meeting number & Category header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                            Pertemuan {mat.meeting}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${cat.color}`}>
                            {cat.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEditMaterial(mat)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Edit Materi"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteMaterial(mat.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Hapus Materi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Notes */}
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {mat.title}
                        </h3>

                        {mat.description && (
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                            {mat.description}
                          </p>
                        )}
                      </div>

                      {/* Attachments / External Link */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          {mat.fileUrl ? (
                            <a
                              href={mat.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Unduh Berkas: {mat.fileName || 'Berkas Materi'}</span>
                            </a>
                          ) : (
                            <span className="text-slate-400 text-xs italic">
                              Tidak ada lampiran berkas
                            </span>
                          )}

                          {mat.externalLink && (
                            <a
                              href={mat.externalLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Buka Link Eksternal / Referensi</span>
                            </a>
                          )}
                        </div>

                        <span className="text-[11px] text-slate-400">
                          {mat.createdAt ? formatDateTime(mat.createdAt).split('•')[0] : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                <BookMarked className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">
                Belum ada materi pada kategori ini
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Unggah slide PPT atau modul PDF untuk memudahkan belajar menghadapi ujian.
              </p>
              <button
                onClick={() => onOpenMaterialModal(course.id)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                + Tambah Materi Sekarang
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
