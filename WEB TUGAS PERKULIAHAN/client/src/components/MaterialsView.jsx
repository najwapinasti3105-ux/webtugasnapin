import React, { useState, useMemo } from 'react';
import {
  BookMarked, Plus, Search, Filter, FileText, Download,
  ExternalLink, Edit2, Trash2, Layers
} from 'lucide-react';
import { getCourseColor, CATEGORY_LABELS, formatDateTime } from '../utils/helpers';

export default function MaterialsView({
  materials = [],
  courses = [],
  onOpenMaterialModal,
  onEditMaterial,
  onDeleteMaterial,
  onSelectCourse,
  searchQuery = '',
  setSearchQuery
}) {
  const [courseFilter, setCourseFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      const matchCourse = courseFilter === 'all' || m.courseId === courseFilter;
      const matchCategory = categoryFilter === 'all' || m.category === categoryFilter;
      const matchSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.course?.name && m.course.name.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCourse && matchCategory && matchSearch;
    });
  }, [materials, courseFilter, categoryFilter, searchQuery]);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Arsip Materi Kuliah & Slide
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kumpulan slide presentasi, e-book, modul praktikum, dan catatan kuliah per pertemuan.
          </p>
        </div>

        <button
          onClick={() => onOpenMaterialModal()}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm shadow-emerald-500/20 flex items-center justify-center gap-2 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Materi Baru</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Filter:</span>
        </div>

        {/* Course Filter */}
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
        >
          <option value="all">Semua Mata Kuliah</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.name}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
        >
          <option value="all">Semua Kategori</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>

        <span className="text-xs text-slate-400 ml-auto">
          {filteredMaterials.length} materi ditemukan
        </span>
      </div>

      {/* Materials Grid */}
      {filteredMaterials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMaterials.map((mat) => {
            const cat = CATEGORY_LABELS[mat.category] || CATEGORY_LABELS.slide;
            const courseColor = getCourseColor(mat.course?.color);

            return (
              <div
                key={mat.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top info: Meeting and Category */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      Pertemuan {mat.meeting}
                    </span>

                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${cat.color}`}>
                      {cat.label.split(' ')[0]}
                    </span>

                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        onClick={() => onEditMaterial(mat)}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
                        title="Edit Materi"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteMaterial(mat.id)}
                        className="p-1 text-slate-400 hover:text-red-500 rounded-md"
                        title="Hapus Materi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Course Name */}
                  {mat.course && (
                    <button
                      onClick={() => onSelectCourse(mat.courseId)}
                      className={`text-xs font-bold px-2 py-0.5 rounded-md text-left transition hover:opacity-85 ${courseColor.badge}`}
                    >
                      {mat.course.name}
                    </button>
                  )}

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2">
                      {mat.title}
                    </h3>

                    {mat.description && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {mat.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer buttons: Download or External link */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  {mat.fileUrl ? (
                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[170px]">{mat.fileName || 'Unduh Berkas'}</span>
                    </a>
                  ) : mat.externalLink ? (
                    <a
                      href={mat.externalLink}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Link Eksternal</span>
                    </a>
                  ) : (
                    <span className="text-slate-400 italic text-[11px]">Catatan Perkuliahan</span>
                  )}

                  <button
                    onClick={() => onSelectCourse(mat.courseId)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-medium"
                  >
                    Buka Matkul →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
            <BookMarked className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200">
            Tidak ada materi yang ditemukan
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Ubah filter pencarian atau unggah modul dan slide kuliah pertama Anda.
          </p>
        </div>
      )}
    </div>
  );
}
