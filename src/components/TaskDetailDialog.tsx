'use client';

import { useEffect } from 'react';
import {
  Mail,
  MessageSquareText,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { dayText, initials, taskKey } from '@/lib/services/logbook-service';
import { avatarColorClass, categoryBadgeClass, statusBadgeClass } from '@/lib/ui/badges';
import type { EventType, LogEvent, MailDraft, TaskView } from '@/types/logbook';

export interface TaskDetailDialogProps {
  task: TaskView | null;
  events: LogEvent[];
  categories: string[];
  onClose: () => void;
  onAddEvent: (type: EventType) => void;
  onEditTask: () => void;
  onRequestDeleteTask: (task: TaskView) => void;
  onRequestDeleteEvent: (event: LogEvent) => void;
}

function buildMailtoHref(mail: MailDraft): string {
  const recipients = mail.recipients.map((email) => encodeURIComponent(email)).join(',');
  return `mailto:${recipients}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(
    mail.body
  )}`;
}

export function TaskDetailDialog({
  task,
  events,
  categories,
  onClose,
  onAddEvent,
  onEditTask,
  onRequestDeleteTask,
  onRequestDeleteEvent,
}: TaskDetailDialogProps) {
  useEffect(() => {
    if (!task) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f2922]/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#dce7e1] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#e8efeb] px-5 py-4">
          <div className="min-w-0">
            <h2 id="detail-dialog-title" className="text-lg font-bold tracking-tight text-[#132a23]">
              {task.title}
            </h2>
            <p className="tabular-nums mt-0.5 text-xs font-semibold text-[#556b63]">
              {taskKey(task.id)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="rounded-lg p-1.5 text-[#556b63] hover:bg-[#f0f5f2] hover:text-[#132a23]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#e8efeb] bg-[#f6faf8] p-3.5 sm:grid-cols-3">
            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Kategori</span>
              <span
                className={`mt-1 inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryBadgeClass(
                  categories,
                  task.category
                )}`}
              >
                {task.category}
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Status</span>
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                  task.status
                )}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                <span>{task.status}</span>
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Progres</span>
              <span className="tabular-nums mt-1 block text-sm font-bold text-[#132a23]">
                {task.progress}%
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Tanggal start</span>
              <span className="tabular-nums mt-1 block text-xs font-semibold text-[#1e3830]">
                {dayText(task.start)}
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Tanggal progres</span>
              <span className="tabular-nums mt-1 block text-xs font-semibold text-[#1e3830]">
                {dayText(task.progress_date)}
              </span>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#5b7168]">Tanggal finish</span>
              <span className="tabular-nums mt-1 block text-xs font-semibold text-[#1e3830]">
                {dayText(task.finish)}
              </span>
            </div>
          </div>

          {task.details && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#2e473f]">
              {task.details}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#132a23]">PIC:</span>
            {task.pics.map((pic) => (
              <span
                key={pic.id}
                title={pic.email}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce7e1] bg-[#f9fbfa] px-2.5 py-1 text-xs font-semibold text-[#1f3b32]"
              >
                <span
                  aria-hidden="true"
                  className={`grid h-5 w-5 place-items-center rounded-full text-[9px] font-extrabold ${avatarColorClass(
                    pic.name
                  )}`}
                >
                  {initials(pic.name)}
                </span>
                <span>{pic.name}</span>
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#edf2ef] pb-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAddEvent('Progres')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-3 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Update Progres</span>
              </button>
              <button
                type="button"
                onClick={() => onAddEvent('Instruksi')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
              >
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Instruksi PIC</span>
              </button>
              <button
                type="button"
                onClick={() => onAddEvent('Follow-up')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Follow-up ke Pusat</span>
              </button>
              <button
                type="button"
                onClick={onEditTask}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="delete-task-btn"
              onClick={() => onRequestDeleteTask(task)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#fecdca] bg-[#fef3f2] px-3 py-2 text-xs font-semibold text-[#b42318] hover:bg-[#fee4e2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus Pekerjaan</span>
            </button>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-bold text-[#132a23]">
              Riwayat Pekerjaan ({events.length})
            </h3>

            {events.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#556b63]">
                Belum ada riwayat pekerjaan.
              </p>
            ) : (
              <div className="mt-2 divide-y divide-[#edf2ef]">
                {events.map((event) => (
                  <article
                    key={event.id}
                    data-testid={`history-entry-${event.id}`}
                    className="py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#132a23]">
                          {event.type}
                          {event.type === 'Progres'
                            ? ` · ${event.status} (${event.progress}%)`
                            : ''}
                        </p>
                        <p className="tabular-nums mt-0.5 text-[11px] text-[#556b63]">
                          {event.author} · {dayText(event.date)}
                        </p>
                      </div>

                      <button
                        type="button"
                        data-testid={`delete-event-${event.id}`}
                        onClick={() => onRequestDeleteEvent(event)}
                        aria-label={`Hapus riwayat ${event.type} tanggal ${event.date}`}
                        className="inline-flex items-center gap-1 rounded-md border border-[#fecdca] bg-[#fef3f2] px-2 py-1 text-[11px] font-semibold text-[#b42318] hover:bg-[#fee4e2]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#2d463e]">
                      {event.note}
                    </p>

                    {event.mail && event.mail.recipients.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <a
                          href={buildMailtoHref(event.mail)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#dce7e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#234338] hover:bg-[#f4f7f5]"
                        >
                          <Mail className="h-3 w-3" aria-hidden="true" />
                          <span>Buka Draf Email</span>
                        </a>
                        <span className="rounded bg-[#f1f6f3] px-2 py-1 text-[11px] text-[#446257]">
                          {event.mail.recipients.join(', ')}
                        </span>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
