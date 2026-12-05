'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import type { EventFormInput, EventType, TaskView } from '@/types/logbook';

export interface EventFormDialogProps {
  open: boolean;
  type: EventType;
  task: TaskView | null;
  statuses: string[];
  today: string;
  headOfficeEmail: string;
  onClose: () => void;
  onBackToDetail: () => void;
  onSubmit: (taskId: number, input: EventFormInput) => void;
}

const HEADING_MAP: Record<EventType, string> = {
  Progres: 'Update Progres',
  Instruksi: 'Instruksi PIC',
  'Follow-up': 'Follow-up ke Kantor Pusat',
};

export function EventFormDialog({
  open,
  type,
  task,
  statuses,
  today,
  headOfficeEmail,
  onClose,
  onBackToDetail,
  onSubmit,
}: EventFormDialogProps) {
  const [date, setDate] = useState(today);
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState('Berjalan');
  const [progress, setProgress] = useState('0');
  const [finish, setFinish] = useState(today);
  const [recipient, setRecipient] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !task) return;
    const candidates = [today, task.start, type === 'Progres' ? task.progress_date : null].filter(
      (item): item is string => Boolean(item)
    );
    const defaultDate = candidates.sort().at(-1) || today;

    setDate(defaultDate);
    setAuthor('');
    setStatus(task.status);
    setProgress(String(task.progress));
    setFinish(task.finish || defaultDate);
    setRecipient(headOfficeEmail);
    setNote('');
    setError('');
  }, [open, type, task, today, headOfficeEmail]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !task) return null;

  const isProgress = type === 'Progres';
  const isDone = isProgress && status === 'Selesai';

  const handleStatusChange = (nextStatus: string) => {
    setStatus(nextStatus);
    if (nextStatus === 'Selesai') {
      setProgress('100');
      if (!finish || finish < date) setFinish(date);
    } else if (Number(progress) === 100) {
      setProgress('0');
    }
  };

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (finish < nextDate) setFinish(nextDate);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      onSubmit(task.id, {
        type,
        author,
        date,
        note,
        ...(isProgress
          ? {
              status,
              progress: Number(progress),
              finish: isDone ? finish : null,
            }
          : {}),
        ...(type === 'Follow-up' ? { recipient } : {}),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pembaruan.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2922]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-xl border border-[#dce7e1] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#e8efeb] px-5 py-4">
          <div>
            <h2 id="event-form-title" className="text-lg font-bold text-[#132a23]">
              {HEADING_MAP[type]}
            </h2>
            <p className="mt-0.5 text-xs text-[#556b63]">{task.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pembaruan"
            className="rounded-lg p-1.5 text-[#556b63] hover:bg-[#f0f5f2] hover:text-[#132a23]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label>
              <span className="mb-1 block text-xs font-bold text-[#1f3b32]">
                {isProgress ? 'Tanggal progres' : 'Tanggal pembaruan'}
              </span>
              <input
                type="date"
                name="date"
                min={task.start}
                required
                value={date}
                onChange={(event) => handleDateChange(event.target.value)}
                className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
              />
            </label>

            <label>
              <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Dicatat oleh</span>
              <select
                name="author"
                required
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                className="w-full rounded-lg border border-[#d6e4dc] bg-white px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
              >
                <option value="">Pilih PIC</option>
                {task.pics.map((pic) => (
                  <option key={pic.id} value={pic.id}>
                    {pic.name}
                  </option>
                ))}
              </select>
            </label>

            {isProgress && (
              <>
                <label>
                  <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Status</span>
                  <select
                    name="status"
                    value={status}
                    onChange={(event) => handleStatusChange(event.target.value)}
                    className="w-full rounded-lg border border-[#d6e4dc] bg-white px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Progres (%)</span>
                  <input
                    type="number"
                    name="progress"
                    min={0}
                    max={100}
                    step={1}
                    required
                    value={progress}
                    onChange={(event) => setProgress(event.target.value)}
                    className="tabular-nums w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                  />
                </label>

                {isDone && (
                  <label className="sm:col-span-2">
                    <span className="mb-1 block text-xs font-bold text-[#1f3b32]">
                      Tanggal finish
                    </span>
                    <input
                      type="date"
                      name="finish"
                      min={date}
                      required
                      value={finish}
                      onChange={(event) => setFinish(event.target.value)}
                      className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                    />
                  </label>
                )}
              </>
            )}

            {type === 'Follow-up' && (
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-bold text-[#1f3b32]">
                  Email kantor pusat
                </span>
                <input
                  type="email"
                  name="recipient"
                  maxLength={254}
                  required
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                  className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
                />
              </label>
            )}

            <label className="sm:col-span-2">
              <span className="mb-1 block text-xs font-bold text-[#1f3b32]">
                {type === 'Instruksi' ? 'Instruksi' : 'Catatan'}
              </span>
              <textarea
                name="note"
                maxLength={3000}
                rows={4}
                required
                value={note}
                onChange={(event) => setNote(event.target.value)}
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
              onClick={onBackToDetail}
              className="inline-flex items-center gap-1 rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#29433a] hover:bg-[#f4f7f5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-4 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simpan Pembaruan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
