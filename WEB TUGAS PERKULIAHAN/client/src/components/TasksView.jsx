import React, { useState, useMemo } from 'react';
import {
  CheckSquare, Plus, Search, Filter, Clock, User, Users, AlertCircle,
  CheckCircle2, Download, ExternalLink, Edit2, Trash2, ArrowUpDown
} from 'lucide-react';
import {
  getCourseColor, getDeadlineInfo, PRIORITY_CONFIG, STATUS_CONFIG,
  formatDateTime, getTaskAlert
} from '../utils/helpers';
import TaskAlertBadge from './TaskAlertBadge';

export default function TasksView({
  tasks = [],
  courses = [],
  onOpenTaskModal,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
  onToggleMemberChecklist,
  onSelectCourse,
  searchQuery = '',
  setSearchQuery
}) {
  const [typeFilter, setTypeFilter] = useState('all'); // all, mandiri, kelompok
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline_asc'); // deadline_asc, deadline_desc, priority

  const filteredTasks = useMemo(() => {
    let result = tasks.filter((t) => {
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      const matchCourse = courseFilter === 'all' || t.courseId === courseFilter;
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.groupName && t.groupName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.course?.name && t.course.name.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchType && matchCourse && matchStatus && matchPriority && matchSearch;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'deadline_asc') {
        return new Date(a.deadline || 0) - new Date(b.deadline || 0);
      }
      if (sortBy === 'deadline_desc') {
        return new Date(b.deadline || 0) - new Date(a.deadline || 0);
      }
      if (sortBy === 'priority') {
        const pOrder = { tinggi: 1, sedang: 2, rendah: 3 };
        return (pOrder[a.priority] || 4) - (pOrder[b.priority] || 4);
      }
      return 0;
    });

    return result;
  }, [tasks, typeFilter, courseFilter, statusFilter, priorityFilter, sortBy, searchQuery]);

  const mandiriCount = tasks.filter((t) => t.type === 'mandiri').length;
  const kelompokCount = tasks.filter((t) => t.type === 'kelompok').length;

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Semua Tugas Perkuliahan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daftar terpadu seluruh tugas mandiri & kelompok dari semua mata kuliah.
          </p>
        </div>

        <button
          onClick={() => onOpenTaskModal()}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm shadow-indigo-500/20 flex items-center justify-center gap-2 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Tugas Baru</span>
        </button>
      </div>

      {/* Main Filter Section */}
      <div className="space-y-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Tipe Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
              typeFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Semua Tugas ({tasks.length})
          </button>
          <button
            onClick={() => setTypeFilter('mandiri')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              typeFilter === 'mandiri'
                ? 'bg-indigo-600 text-white shadow-xs font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Tugas Mandiri ({mandiriCount})</span>
          </button>
          <button
            onClick={() => setTypeFilter('kelompok')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              typeFilter === 'kelompok'
                ? 'bg-purple-600 text-white shadow-xs font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Tugas Kelompok ({kelompokCount})</span>
          </button>
        </div>

        {/* Dropdowns Row: Course, Status, Priority, Sort */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Course filter */}
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Semua Mata Kuliah</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="todo">⚪ Belum Mulai</option>
            <option value="in_progress">🔵 Sedang Dikerjakan</option>
            <option value="completed">🟢 Sudah Selesai</option>
          </select>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Semua Prioritas</option>
            <option value="tinggi">🔴 Prioritas Tinggi</option>
            <option value="sedang">🟡 Prioritas Sedang</option>
            <option value="rendah">🟢 Prioritas Rendah</option>
          </select>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 ml-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="deadline_asc">Tenggat Terdekat</option>
              <option value="deadline_desc">Tenggat Terjauh</option>
              <option value="priority">Prioritas Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Cards List */}
      {filteredTasks.length > 0 ? (
        <div className="space-y-3.5">
          {filteredTasks.map((task) => {
            const deadlineInfo = getDeadlineInfo(task.deadline, task.status === 'completed');
            const alert = getTaskAlert(task);
            const isKelompok = task.type === 'kelompok';
            const courseColor = getCourseColor(task.course?.color);
            const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.sedang;
            const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo;

            const completedMembers = (task.groupMembers || []).filter((m) => m.done).length;
            const totalMembers = (task.groupMembers || []).length;

            return (
              <div
                key={task.id}
                className={`p-5 rounded-2xl border border-l-4 transition-all ${alert.card}`}
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Course, Type, Priority, Status, Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Tanda warna deadline (belum selesai) */}
                      <TaskAlertBadge task={task} />
                      {/* Course Clickable Tag */}
                      {task.course && (
                        <button
                          onClick={() => onSelectCourse(task.courseId)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg transition hover:opacity-90 ${courseColor.badge}`}
                          title="Buka Mata Kuliah"
                        >
                          {task.course.name}
                        </button>
                      )}

                      {/* Mandiri vs Kelompok Pill */}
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

                      {/* Priority */}
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${priority.badge}`}>
                        {priority.label}
                      </span>

                      {/* Status */}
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

                    {/* Actions */}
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
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* TUGAS KELOMPOK: Member Checklist */}
                  {isKelompok && task.groupMembers && task.groupMembers.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-purple-600" />
                          <span>Anggota Kelompok & Progres:</span>
                        </span>
                        <span className="font-semibold text-purple-700 dark:text-purple-300">
                          {completedMembers} dari {totalMembers} bagian selesai
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {task.groupMembers.map((member) => (
                          <div
                            key={member.id}
                            onClick={() => onToggleMemberChecklist(task.id, member.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition select-none ${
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
                                <span className="ml-1 text-[10px] opacity-75">
                                  • {member.role}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer Row: Deadline info, Files, Links */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-medium ${
                        deadlineInfo.isOverdue
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 font-semibold'
                          : deadlineInfo.status === 'urgent'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-semibold'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Deadline: {formatDateTime(task.deadline)} ({deadlineInfo.text})</span>
                    </div>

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
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200">
            Tidak ada tugas yang sesuai filter
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Ubah kriteria filter atau buat tugas baru untuk memulai.
          </p>
        </div>
      )}
    </div>
  );
}
