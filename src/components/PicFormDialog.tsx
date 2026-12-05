'use client';

import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Pic, PicFormInput } from '@/types/logbook';

export interface PicFormDialogProps {
  open: boolean;
  editingPic: Pic | null;
  onClose: () => void;
  onSubmit: (input: PicFormInput, picId?: string) => void;
}

export function PicFormDialog({ open, editingPic, onClose, onSubmit }: PicFormDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(editingPic?.name || '');
    setEmail(editingPic?.email || '');
    setError('');
  }, [open, editingPic]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      onSubmit({ name, email }, editingPic?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan PIC.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2922]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pic-form-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[#dce7e1] bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#e8efeb] px-5 py-4">
          <h2 id="pic-form-title" className="text-lg font-bold text-[#132a23]">
            {editingPic ? 'Edit PIC' : 'Tambah PIC'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form PIC"
            className="rounded-lg p-1.5 text-[#556b63] hover:bg-[#f0f5f2] hover:text-[#132a23]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="space-y-3.5">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Nama PIC</span>
              <input
                name="name"
                maxLength={80}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Email</span>
              <input
                type="email"
                name="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#29433a] hover:bg-[#f4f7f5]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-4 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simpan PIC</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
