import React from 'react';
import {
  BookOpen, CheckSquare, Users, User, AlertCircle, Clock,
  ArrowRight, FileText, CheckCircle2, Calendar, Plus, Sparkles, ExternalLink
} from 'lucide-react';
import { getCourseColor, getDeadlineInfo, getTaskAlert, PRIORITY_CONFIG, CATEGORY_LABELS } from '../utils/helpers';

export default function DashboardView({
  dashboardData,
  courses = [],
  onSelectCourse,
  onOpenTaskModal,
  onOpenCourseModal,
  onToggleTaskStatus,
  onEditTask,
  onViewAllTasks,
  onViewAllCourses
}) {
  const stats = dashboardData?.stats || {};
  const upcomingTasks = dashboardData?.upcomingTasks || [];
  const overdueTasks = dashboardData?.overdueTasks || [];
  const urgentTasks = (dashboardData?.upcomingTasks || []).filter((t) => getTaskAlert(t).level === 'urgent');
  const recentMaterials = dashboardData?.recentMaterials || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-700 text-white p-6 sm:p-8 shadow-xl shadow-indigo-500/10">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-48 -mb-10 w-40 h-40 rounded-full bg-blue-400/20 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wide uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Najwa Pinasti — 240511153
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Belajar & Berproses! 🎓
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-white">
                👩‍🎓 Najwa Pinasti
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-indigo-100">
                NIM 240511153
              </span>
            </div>
            <p className="mt-2 text-indigo-100 text-sm leading-relaxed">
              Pantau seluruh tugas perkuliahan (mandiri & kelompok) serta materi belajar per mata kuliah dalam satu tempat yang rapi dan terorganisir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenTaskModal}
              className="px-4 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm rounded-xl shadow-md transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-indigo-600" />
              <span>Tambah Tugas</span>
            </button>
            <button
              onClick={onOpenCourseModal}
              className="px-4 py-2.5 bg-indigo-500/30 hover:bg-indigo-500/40 border border-white/20 text-white font-semibold text-sm rounded-xl transition active:scale-95"
            >
              + Mata Kuliah
            </button>
          </div>
        </div>
      </div>

      {/* Overdue Warning Alert Banner (if any) */}
      {overdueTasks.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-red-900 dark:text-red-200">
                Perhatian: Ada {overdueTasks.length} Tugas yang Melewati Deadline!
              </h3>
              <p className="text-xs text-red-700 dark:text-red-400">
                Segera selesaikan atau perbarui status tugas agar tidak tertinggal penilaian dosen.
              </p>
            </div>
          </div>
          <button
            onClick={onViewAllTasks}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl self-start sm:self-auto transition"
          >
            Lihat Tugas Terlewat
          </button>
        </div>
      )}

      {/* Urgent Reminder Banner: deadline kurang dari 24 jam */}
      {urgentTasks.length > 0 && (
        <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/60 flex items-start gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/60 text-orange-600 dark:text-orange-400 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-orange-900 dark:text-orange-200">
              Pengingat: {urgentTasks.length} tugas belum selesai dan deadline-nya kurang dari 24 jam!
            </h3>
            <p className="text-xs text-orange-700 dark:text-orange-300 truncate">
              {urgentTasks.slice(0, 3).map((t) => t.title).join(' • ')}
              {urgentTasks.length > 3 ? ` • +${urgentTasks.length - 3} lainnya` : ''}
            </p>
          </div>
        </div>
      )}

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Courses */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Mata Kuliah
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalCourses || 0}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <span>Aktif semester ini</span>
          </div>
        </div>

        {/* Tugas Mandiri */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tugas Mandiri
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.mandiriPending || 0}
            <span className="text-sm font-normal text-slate-400 ml-1.5">
              / {stats.mandiriTotal || 0}
            </span>
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
            {stats.mandiriCompleted || 0} tugas telah selesai
          </div>
        </div>

        {/* Tugas Kelompok */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Tugas Kelompok
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.kelompokPending || 0}
            <span className="text-sm font-normal text-slate-400 ml-1.5">
              / {stats.kelompokTotal || 0}
            </span>
          </div>
          <div className="text-xs text-purple-600 dark:text-purple-400 mt-1 font-medium">
            {stats.kelompokCompleted || 0} tugas telah selesai
          </div>
        </div>

        {/* Materi Kuliah */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Materi & Slide
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalMaterials || 0}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Slide, modul & catatan
          </div>
        </div>
      </div>

      {/* Main Grid: Upcoming Deadlines + Courses Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Upcoming Deadlines */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Tenggat Waktu Terdekat
              </h2>
            </div>
            <button
              onClick={onViewAllTasks}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 group"
            >
              <span>Lihat Semua Tugas</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {upcomingTasks.length > 0 ? (
            <div className="space-y-3">
              {upcomingTasks.map((task) => {
                const deadlineInfo = getDeadlineInfo(task.deadline);
                const alert = getTaskAlert(task);
                const isKelompok = task.type === 'kelompok';
                const courseColor = getCourseColor(task.course?.color);
                const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.sedang;

                return (
                  <div
                    key={task.id}
                    className={`p-4 rounded-2xl border border-l-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 group ${alert.card}`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Checkbox toggle status */}
                      <button
                        onClick={() => onToggleTaskStatus(task.id, 'completed')}
                        className="mt-0.5 w-5 h-5 rounded-lg border-2 border-slate-300 dark:border-slate-600 hover:border-emerald-500 flex items-center justify-center text-transparent hover:text-emerald-500 transition flex-shrink-0"
                        title="Tandai Selesai"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Course badge */}
                          {task.course && (
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${courseColor.badge}`}>
                              {task.course.name}
                            </span>
                          )}

                          {/* Type badge: Mandiri vs Kelompok */}
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                              isKelompok
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            }`}
                          >
                            {isKelompok ? <Users className="w-3 h-3" /> : <User className="w-3 h-3" />}
                            {isKelompok ? (task.groupName || 'Tugas Kelompok') : 'Tugas Mandiri'}
                          </span>

                          {/* Priority */}
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${priority.badge}`}>
                            {priority.label}
                          </span>
                        </div>

                        <h3
                          onClick={() => onEditTask(task)}
                          className="font-bold text-sm text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer truncate transition"
                        >
                          {task.title}
                        </h3>

                        {/* Group members mini checklist overview */}
                        {isKelompok && task.groupMembers && task.groupMembers.length > 0 && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                            <span>Anggota: {task.groupMembers.filter(m => m.done).length}/{task.groupMembers.length} bagian selesai</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Deadline Pill */}
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end justify-between flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                      <div
                        className={`text-xs font-semibold px-2.5 py-1 rounded-xl flex items-center gap-1.5 border ${alert.pill}`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{deadlineInfo.text}</span>
                      </div>

                      <button
                        onClick={() => onEditTask(task)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                      >
                        Buka Rincian
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Semua Tugas Sudah Selesai!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Hebat! Tidak ada tugas yang mendekati deadline saat ini. Nikmati waktu luangmu atau tambah tugas baru.
              </p>
            </div>
          )}
        </div>

        {/* Right 1 Col: Courses Quick Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Mata Kuliah
              </h2>
            </div>
            <button
              onClick={onViewAllCourses}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 group"
            >
              <span>Semua</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="space-y-3">
            {courses.slice(0, 4).map((course) => {
              const color = getCourseColor(course.color);

              return (
                <div
                  key={course.id}
                  onClick={() => onSelectCourse(course.id)}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-indigo-400 dark:hover:border-indigo-600 cursor-pointer transition group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                      {course.code} • {course.credits} SKS
                    </span>
                    <span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate">
                    {course.name}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {course.lecturer || 'Dosen Pengampu'}
                  </p>

                  {/* Stats counts for this course */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-3">
                      <span title="Tugas Mandiri">👤 {course.mandiriCount || 0} Mandiri</span>
                      <span title="Tugas Kelompok">👥 {course.kelompokCount || 0} Kelompok</span>
                    </div>
                    <span>{course.materialCount || 0} Materi</span>
                  </div>
                </div>
              );
            })}

            {courses.length === 0 && (
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-400">Belum ada mata kuliah terdaftar.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Materials Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Materi Kuliah & Slide Terbaru
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {recentMaterials.map((mat) => {
            const cat = CATEGORY_LABELS[mat.category] || CATEGORY_LABELS.slide;

            return (
              <div
                key={mat.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Pertemuan {mat.meeting}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${cat.color}`}>
                      {cat.label.split(' ')[0]}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-2">
                    {mat.title}
                  </h3>

                  {mat.course && (
                    <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 truncate">
                      {mat.course.name}
                    </p>
                  )}

                  {mat.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {mat.description}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  {mat.fileUrl ? (
                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Unduh Berkas</span>
                    </a>
                  ) : mat.externalLink ? (
                    <a
                      href={mat.externalLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Link</span>
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Catatan Teks</span>
                  )}

                  <button
                    onClick={() => onSelectCourse(mat.courseId)}
                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    Buka Matkul →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
