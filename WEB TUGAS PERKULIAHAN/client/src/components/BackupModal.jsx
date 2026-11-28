import React, { useState } from 'react';
import { X, Download, Upload, ShieldCheck, RefreshCw, AlertTriangle, Database } from 'lucide-react';
import { exportBackup, importBackup } from '../services/api';

export default function BackupModal({ isOpen, onClose, onRefreshData }) {
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState(null);

  if (!isOpen) return null;

  const handleDownload = () => {
    exportBackup();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setImporting(true);
        setMessage(null);
        const parsed = JSON.parse(event.target.result);
        if (!parsed.courses || !parsed.tasks) {
          throw new Error('Format file JSON tidak valid!');
        }

        await importBackup(parsed);
        setMessage({ type: 'success', text: 'Data berhasil dipulihkan dari file backup!' });
        if (onRefreshData) onRefreshData();
      } catch (err) {
        setMessage({ type: 'error', text: 'Gagal memulihkan data: ' + err.message });
      } finally {
        setImporting(false);
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                Cadangan Data (Backup & Restore)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simpan data tugas dan materi ke komputer agar aman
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

        <div className="p-6 space-y-5">
          {message && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
              }`}
            >
              {message.type === 'success' ? <ShieldCheck className="w-4 h-4 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 flex-shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {/* Export card */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Unduh Cadangan (Export JSON)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Simpan seluruh data mata kuliah, tugas mandiri/kelompok, dan catatan materi ke file JSON.
              </p>
            </div>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition whitespace-nowrap"
            >
              <Download className="w-4 h-4" /> Unduh
            </button>
          </div>

          {/* Import card */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Pulihkan Data (Import JSON)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Masukkan berkas JSON hasil cadangan sebelumnya untuk mengembalikan data.
              </p>
            </div>
            <label className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition whitespace-nowrap">
              <Upload className="w-4 h-4" />
              <span>{importing ? 'Memproses...' : 'Pilih Berkas'}</span>
              <input
                type="file"
                accept=".json"
                className="hidden"
                disabled={importing}
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
