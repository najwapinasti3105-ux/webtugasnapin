import React, { useState, useMemo } from 'react';
import {
  BookOpen, Plus, Search, Filter, Clock, MapPin, User, Mail,
  CheckSquare, FileText, MoreVertical, Edit2, Trash2, ArrowRight
} from 'lucide-react';
import { getCourseColor } from '../utils/helpers';

export default function CoursesView({
  courses = [],
  onSelectCourse,
  onOpenCourseModal,
  onEditCourse,
  onDeleteCourse,
  onOpenTaskModal,
  onOpenMaterialModal,
  searchQuery = ''
}) {
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [selectedDay, setSelectedDay] = useState('all');

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.lecturer && c.lecturer.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchSemester =
        selectedSemester === 'all' || String(c.semester) === String(selectedSemester);

      const matchDay = selectedDay === 'all' || c.day === selectedDay;

      return matchSearch && matchSemester && matchDay;
    });
  }, [courses, searchQuery, selectedSemester, selectedDay]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Semua Mata Kuliah
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola daftar mata kuliah, dosen, jadwal tatap muka, tugas serta materi kuliah.
          </p>
        </div>

        <button
          onClick={onOpenCourseModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm shadow-indigo-500/20 flex items-center justify-center gap-2 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Mata Kuliah</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Filter:</span>
        </div>

        {/* Semester Filter */}
        <select
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">Semua Semester</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>

        {/* Day Filter */}
        <select
          value={selectedDay}
          onChange={(e) => setSelectedDay(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">Semua Hari</option>
          {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <span className="text-xs text-slate-400 ml-auto">
          Menampilkan {filteredCourses.length} dari {courses.length} matkul
        </span>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const color = getCourseColor(course.color);

            return (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-700 transition flex flex-col justify-between overflow-hidden group"
              >
                {/* Top colored accent bar */}
                <div className={`h-2.5 bg-gradient-to-r ${color.gradient}`} />

                <div className="p-5 flex-1 space-y-4">
                  {/* Top info row */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tracking-wider">
                          {course.code}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          {course.credits} SKS • Smt {course.semester}
                        </span>
                      </div>
                      <h3
                        onClick={() => onSelectCourse(course.id)}
                        className="font-bold text-lg text-slate-900 dark:text-white mt-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 cursor-pointer transition line-clamp-1"
                      >
                        {course.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditCourse(course)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Edit Mata Kuliah"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteCourse(course.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Hapus Mata Kuliah"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Lecturer & Schedule Info */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {course.lecturer && (
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{course.lecturer}</span>
                      </div>
                    )}
                    {course.lecturerContact && (
                      <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{course.lecturerContact}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{course.day}, {course.time}</span>
                    </div>
                    {course.room && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{course.room}</span>
                      </div>
                    )}
                  </div>

                  {/* Task & Material Counters */}
                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase">T. Mandiri</div>
                      <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                        {course.mandiriCount || 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase">T. Kelompok</div>
                      <div className="text-sm font-bold text-purple-600 dark:text-purple-400">
                        {course.kelompokCount || 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase">Materi</div>
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {course.materialCount || 0}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Progres Tugas Selesai</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {course.completedCount || 0}/{course.totalTasks || 0} ({course.progressPercent || 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${course.progressPercent || 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenTaskModal(course.id)}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition"
                      title="Tambah Tugas untuk Matkul Ini"
                    >
                      + Tugas
                    </button>
                    <button
                      onClick={() => onOpenMaterialModal(course.id)}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition"
                      title="Tambah Materi untuk Matkul Ini"
                    >
                      + Materi
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectCourse(course.id)}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <span>Buka</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200">
            Tidak ada mata kuliah yang cocok
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Coba ubah filter pencarian atau tambahkan mata kuliah baru.
          </p>
        </div>
      )}
    </div>
  );
}
