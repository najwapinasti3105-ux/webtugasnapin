import React, { useState, useEffect } from 'react';
import {
  X, CheckSquare, Users, User, Calendar, Clock, AlertCircle,
  Link, Paperclip, Plus, Trash2, Upload, FileText, CheckCircle2
} from 'lucide-react';
import { uploadFile } from '../services/api';

export default function TaskModal({ isOpen, onClose, onSave, task, courses = [], defaultCourseId = '' }) {
  const [formData, setFormData] = useState({
    courseId: defaultCourseId || '',
    title: '',
    type: 'mandiri', // 'mandiri' or 'kelompok'
    description: '',
    deadline: '',
    priority: 'sedang',
    status: 'todo',
    submissionLink: '',
    groupName: '',
    groupMembers: [],
    attachments: []
  });

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        courseId: task.courseId || defaultCourseId || (courses[0]?.id || ''),
        title: task.title || '',
        type: task.type || 'mandiri',
        description: task.description || '',
        deadline: task.deadline ? task.deadline.slice(0, 16) : '',
        priority: task.priority || 'sedang',
        status: task.status || 'todo',
        submissionLink: task.submissionLink || '',
        groupName: task.groupName || '',
        groupMembers: Array.isArray(task.groupMembers) ? [...task.groupMembers] : [],
        attachments: Array.isArray(task.attachments) ? [...task.attachments] : []
      });
    } else {
      // Default deadline: 3 days from now at 23:59
      const defaultDate = new Date(Date.now() + 3 * 86400000);
      const year = defaultDate.getFullYear();
      const month = String(defaultDate.getMonth() + 1).padStart(2, '0');
      const day = String(defaultDate.getDate()).padStart(2, '0');
      const defaultDeadline = `${year}-${month}-${day}T23:59`;

      setFormData({
        courseId: defaultCourseId || (courses[0]?.id || ''),
        title: '',
        type: 'mandiri',
        description: '',
        deadline: defaultDeadline,
        priority: 'sedang',
        status: 'todo',
        submissionLink: '',
        groupName: '',
        groupMembers: [],
        attachments: []
      });
    }
    setError('');
  }, [task, isOpen, defaultCourseId, courses]);

  if (!isOpen) return null;

  // Add Member to Group
  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    const newMember = {
      id: 'm_' + Date.now(),
      name: newMemberName.trim(),
      role: newMemberRole.trim() || 'Anggota Kelompok',
      done: false
    };
    setFormData({
      ...formData,
      groupMembers: [...formData.groupMembers, newMember]
    });
    setNewMemberName('');
    setNewMemberRole('');
  };

  // Remove Member
  const handleRemoveMember = (memberId) => {
    setFormData({
      ...formData,
      groupMembers: formData.groupMembers.filter((m) => m.id !== memberId)
    });
  };

  // Toggle Member Done state
  const handleToggleMember = (memberId) => {
    setFormData({
      ...formData,
      groupMembers: formData.groupMembers.map((m) =>
        m.id === memberId ? { ...m, done: !m.done } : m
      )
    });
  };

  // Handle File Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      const res = await uploadFile(file);
      setFormData((prev) => ({
        ...prev,
        attachments: [
          ...prev.attachments,
          {
            fileName: res.fileName,
            fileUrl: res.fileUrl,
            size: res.size
          }
        ]
      }));
    } catch (err) {
      alert('Gagal mengunggah file: ' + err.message);
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = (index) => {
    setFormData({
      ...formData,
      attachments: formData.attachments.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.courseId) {
      setError('Silakan pilih mata kuliah');
      return;
    }
    if (!formData.title.trim()) {
      setError('Judul tugas wajib diisi');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan tugas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              formData.type === 'kelompok'
                ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400'
                : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400'
            }`}>
              {formData.type === 'kelompok' ? <Users className="w-5 h-5" /> : <CheckSquare className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {task ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simpan rincian tugas mandiri maupun tugas kelompok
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

          {/* Tipe Tugas Switcher (Mandiri vs Kelompok) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Kategori Tipe Tugas *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'mandiri' })}
                className={`flex items-center gap-3 p-3.5 rounded-xl border transition text-left ${
                  formData.type === 'mandiri'
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className={`p-2 rounded-lg ${formData.type === 'mandiri' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Tugas Mandiri</div>
                  <div className="text-xs opacity-75">Dikerjakan secara individu</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'kelompok' })}
                className={`flex items-center gap-3 p-3.5 rounded-xl border transition text-left ${
                  formData.type === 'kelompok'
                    ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/50 text-purple-900 dark:text-purple-200 ring-2 ring-purple-500/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className={`p-2 rounded-lg ${formData.type === 'kelompok' ? 'bg-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Tugas Kelompok</div>
                  <div className="text-xs opacity-75">Kolaborasi & pembagian tugas anggota</div>
                </div>
              </button>
            </div>
          </div>

          {/* Course & Title */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mata Kuliah *
              </label>
              <select
                required
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="">Pilih Mata Kuliah...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Judul Tugas *
              </label>
              <input
                type="text"
                required
                placeholder="misal: Laporan Praktikum Modul 3 atau Tugas Besar"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Group Specific Fields */}
          {formData.type === 'kelompok' && (
            <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-purple-900 dark:text-purple-300 mb-1">
                  Nama / Nomor Kelompok
                </label>
                <input
                  type="text"
                  placeholder="misal: Kelompok 4 - Alpha Squad"
                  value={formData.groupName}
                  onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              {/* Members List */}
              <div>
                <label className="block text-xs font-semibold text-purple-900 dark:text-purple-300 mb-1">
                  Anggota & Pembagian Tugas
                </label>

                {formData.groupMembers.length > 0 ? (
                  <div className="space-y-2 mb-3">
                    {formData.groupMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/50 shadow-sm"
                      >
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={member.done}
                            onChange={() => handleToggleMember(member.id)}
                            className="w-4 h-4 text-purple-600 rounded border-slate-300 dark:border-slate-600 focus:ring-purple-500 cursor-pointer"
                          />
                          <div className="truncate">
                            <span className={`text-sm font-medium ${member.done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                              {member.name}
                            </span>
                            {member.role && (
                              <span className="ml-2 text-xs text-purple-600 dark:text-purple-400 bg-purple-100/70 dark:bg-purple-900/40 px-2 py-0.5 rounded-md">
                                {member.role}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member.id)}
                          className="text-slate-400 hover:text-red-500 p-1 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-2">
                    Belum ada anggota ditambahkan. Tambahkan anggota kelompok di bawah ini.
                  </p>
                )}

                {/* Add member inputs */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Nama Teman / Rekan..."
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Tugas/Bagian (misal: Bab 1, UI, dll)"
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Deadline, Priority, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Deadline Pengumpulan
              </label>
              <input
                type="datetime-local"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Tingkat Prioritas
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="rendah">🟢 Prioritas Rendah</option>
                <option value="sedang">🟡 Prioritas Sedang</option>
                <option value="tinggi">🔴 Prioritas Tinggi (Mendesak)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Status Pengerjaan
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="todo">⚪ Belum Mulai</option>
                <option value="in_progress">🔵 Sedang Dikerjakan</option>
                <option value="completed">🟢 Sudah Selesai</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Deskripsi & Instruksi Pengerjaan
            </label>
            <textarea
              rows={3}
              placeholder="Rincian soal, format file pengumpulan, kriteria penilaian dosen..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            />
          </div>

          {/* Link Pengumpulan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Link className="w-3.5 h-3.5 text-slate-400" /> Link Pengumpulan / Repository
            </label>
            <input
              type="url"
              placeholder="https://classroom.google.com atau link Google Drive / GitHub..."
              value={formData.submissionLink}
              onChange={(e) => setFormData({ ...formData, submissionLink: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Lampiran File Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5 text-slate-400" /> Lampiran File (Soal / Template / Draft)
            </label>

            {formData.attachments.length > 0 && (
              <div className="space-y-1.5 mb-2">
                {formData.attachments.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{file.fileName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 transition text-xs text-slate-500 dark:text-slate-400">
              <Upload className="w-4 h-4 text-slate-400" />
              <span>{uploadingFile ? 'Mengunggah file...' : 'Klik untuk unggah file lampiran (PDF, Word, Zip, Gambar)'}</span>
              <input
                type="file"
                className="hidden"
                disabled={uploadingFile}
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* Footer buttons */}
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
              className={`px-5 py-2.5 text-white text-sm font-semibold rounded-xl shadow-md disabled:opacity-50 transition ${
                formData.type === 'kelompok'
                  ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
              }`}
            >
              {loading ? 'Menyimpan...' : (task ? 'Perbarui Tugas' : 'Simpan Tugas')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
