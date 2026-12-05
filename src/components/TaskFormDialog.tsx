'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Plus, X } from 'lucide-react';
import { taskKey } from '@/lib/services/logbook-service';
import type { Pic, TaskFormInput, TaskView } from '@/types/logbook';

export interface TaskFormDialogProps {
  open: boolean;
  editingTask: TaskView | null;
  pics: Pic[];
  categories: string[];
  defaultCategory: string;
  today: string;
  onClose: () => void;
  onBackToDetail?: () => void;
  onCreatePicFirst: () => void;
  onSubmit: (input: TaskFormInput, taskId?: number) => void;
}

export function TaskFormDialog({
  open,
  editingTask,
  pics,
  categories,
  defaultCategory,
  today,
  onClose,
  onBackToDetail,
  onCreatePicFirst,
  onSubmit,
}: TaskFormDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [start, setStart] = useState(today);
  const [picIds, setPicIds] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle(editingTask?.title || '');
    setCategory(editingTask?.category || defaultCategory || categories[0] || '');
    setStart(editingTask?.start || today);
    setPicIds(editingTask ? editingTask.picIds : []);
    setDetails(editingTask?.details || '');
    setError('');
  }, [open, editingTask, defaultCategory, categories, today]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const togglePic = (id: string) => {
    setPicIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      onSubmit({ title, category, start, picIds, details }, editingTask?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pekerjaan.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2922]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-xl border border-[#dce7e1] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#e8efeb] px-5 py-4">
          <div>
            <h2 id="task-form-title" className="text-lg font-bold text-[#132a23]">
              {editingTask ? 'Edit Pekerjaan' : 'Tambah Pekerjaan'}
            </h2>
            {editingTask && (
              <p className="tabular-nums mt-0.5 text-xs font-semibold text-[#556b63]">
                {taskKey(editingTask.id)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pekerjaan"
            className="rounded-lg p-1.5 text-[#556b63] hover:bg-[#f0f5f2] hover:text-[#132a23]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {pics.length === 0 ? (
          <div className="p-5">
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              Tambahkan minimal satu PIC sebelum membuat pekerjaan.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#29433a]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onCreatePicFirst}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah PIC</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Nama pekerjaan</span>
                <input
                  name="title"
                  maxLength={160}
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                />
              </label>

              <label>
                <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Kategori</span>
                <select
                  name="category"
                  required
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-[#d6e4dc] bg-white px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Tanggal start</span>
                <input
                  type="date"
                  name="start"
                  required
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                />
              </label>

              <fieldset className="rounded-lg border border-[#d6e4dc] p-3 sm:col-span-2">
                <legend className="px-1 text-xs font-bold text-[#1f3b32]">PIC</legend>
                <div className="flex max-h-36 flex-wrap gap-3 overflow-y-auto pt-1">
                  {pics.map((pic) => (
                    <label
                      key={pic.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#213d34]"
                    >
                      <input
                        type="checkbox"
                        name="picIds"
                        value={pic.id}
                        checked={picIds.includes(pic.id)}
                        onChange={() => togglePic(pic.id)}
                        className="h-3.5 w-3.5 rounded accent-[#1e7356]"
                      />
                      <span>{pic.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Deskripsi</span>
                <textarea
                  name="details"
                  maxLength={3000}
                  rows={3}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                />
              </label>
            </div>

            {error && (
              <p role="alert" className="mt-3 text-xs font-semibold text-[#b42318]">
                {error}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2 border-t border-[#edf2ef] pt-3.5">
              {editingTask && onBackToDetail ? (
                <button
                  type="button"
                  onClick={onBackToDetail}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#29433a] hover:bg-[#f4f7f5]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kembali</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#29433a] hover:bg-[#f4f7f5]"
                >
                  Batal
                </button>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-4 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simpan Pekerjaan</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
