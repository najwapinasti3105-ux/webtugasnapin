import React, { useState, useEffect } from 'react';
import { X, BookMarked, Upload, FileText, Link, Layers, Calendar, Check, Trash2 } from 'lucide-react';
import { uploadFile } from '../services/api';
import { CATEGORY_LABELS } from '../utils/helpers';

export default function MaterialModal({ isOpen, onClose, onSave, material, courses = [], defaultCourseId = '' }) {
  const [formData, setFormData] = useState({
    courseId: defaultCourseId || '',
    meeting: 1,
    title: '',
    category: 'slide',
    description: '',
    fileUrl: '',
    fileName: '',
    externalLink: ''
  });

  const [uploadingFile, setUploadingFile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (material) {
      setFormData({
        courseId: material.courseId || defaultCourseId || (courses[0]?.id || ''),
        meeting: material.meeting || 1,
        title: material.title || '',
        category: material.category || 'slide',
        description: material.description || '',
        fileUrl: material.fileUrl || '',
        fileName: material.fileName || '',
        externalLink: material.externalLink || ''
      });
    } else {
      setFormData({
        courseId: defaultCourseId || (courses[0]?.id || ''),
        meeting: 1,
        title: '',
        category: 'slide',
        description: '',
        fileUrl: '',
        fileName: '',
        externalLink: ''
      });
    }
    setError('');
  }, [material, isOpen, defaultCourseId, courses]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      const res = await uploadFile(file);
      setFormData((prev) => ({
        ...prev,
        fileUrl: res.fileUrl,
        fileName: res.fileName
      }));
    } catch (err) {
      alert('Gagal mengunggah file: ' + err.message);
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleRemoveFile = () => {
    setFormData((prev) => ({
      ...prev,
      fileUrl: '',
      fileName: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.courseId) {
      setError('Silakan pilih mata kuliah');
      return;
    }
    if (!formData.title.trim()) {
      setError('Judul materi wajib diisi');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan materi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {material ? 'Edit Materi Kuliah' : 'Tambah Materi Baru'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unggah slide PPT, modul PDF, catatan, atau simpan link referensi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mata Kuliah *
              </label>
              <select
                required
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="">Pilih Mata Kuliah...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" /> Pertemuan ke-
              </label>
              <select
                value={formData.meeting}
                onChange={(e) => setFormData({ ...formData, meeting: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {Array.from({ length: 16 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Pertemuan {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Judul / Topik Materi *
            </label>
            <input
              type="text"
              required
              placeholder="misal: Pengenalan State Management & Redux Toolkit"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Kategori Materi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> Kategori Materi
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(CATEGORY_LABELS).map(([catKey, catVal]) => (
                <button
                  type="button"
                  key={catKey}
                  onClick={() => setFormData({ ...formData, category: catKey })}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition ${
                    formData.category === catKey
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500/20 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {catVal.label}
                </button>
              ))}
            </div>
          </div>

          {/* Catatan / Resume */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Rangkuman / Catatan Penting
            </label>
            <textarea
              rows={3}
              placeholder="Poin-poin penting kuliah, rumus, atau catatan dosen saat presentasi..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Unggah Berkas Materi (PDF, PPT, DOC, ZIP)
            </label>

            {formData.fileUrl ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200 truncate">
                    {formData.fileName || 'Berkas Terlampir'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="text-slate-400 hover:text-red-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 p-3.5 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 transition text-xs text-slate-500 dark:text-slate-400">
                <Upload className="w-4 h-4 text-emerald-500" />
                <span>{uploadingFile ? 'Mengunggah...' : 'Klik untuk memilih berkas dari komputer'}</span>
                <input
                  type="file"
                  className="hidden"
                  disabled={uploadingFile}
                  onChange={handleFileUpload}
                />
              </label>
            )}
          </div>

          {/* Link Eksternal */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Link className="w-3.5 h-3.5 text-slate-400" /> Link Luar (Google Drive, YouTube, Jurnal, LMS)
            </label>
            <input
              type="url"
              placeholder="https://drive.google.com/... atau https://youtube.com/..."
              value={formData.externalLink}
              onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || uploadingFile}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-emerald-500/20 disabled:opacity-50 transition"
            >
              {loading ? 'Menyimpan...' : (material ? 'Perbarui Materi' : 'Simpan Materi')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
