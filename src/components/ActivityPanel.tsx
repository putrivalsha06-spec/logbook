'use client';

import { Activity, ChevronRight, MessageSquareText, RefreshCw, Send } from 'lucide-react';
import { dayText } from '@/lib/services/logbook-service';
import type { ActivityView, EventType } from '@/types/logbook';

export interface ActivityPanelProps {
  events: ActivityView[];
  onSelectTask: (taskId: number) => void;
}

function EventTypeIcon({ type }: { type: EventType }) {
  if (type === 'Instruksi') {
    return <MessageSquareText className="h-4 w-4" aria-hidden="true" />;
  }
  if (type === 'Follow-up') {
    return <Send className="h-4 w-4" aria-hidden="true" />;
  }
  return <RefreshCw className="h-4 w-4" aria-hidden="true" />;
}

export function ActivityPanel({ events, onSelectTask }: ActivityPanelProps) {
  const latest = events.slice(0, 5);

  return (
    <section
      id="activity-panel"
      aria-labelledby="activity-panel-title"
      className="rounded-xl border border-[#dce7e1] bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#edf2ef] px-5 py-4">
        <div>
          <h2 id="activity-panel-title" className="text-base font-bold tracking-tight text-[#132a23]">
            Aktivitas Terbaru
          </h2>
          <p className="mt-0.5 text-xs text-[#556b63]">
            Pembaruan progres, instruksi PIC, dan follow-up kantor pusat.
          </p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e7f5ed] text-[#1e7356]">
          <Activity className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <div className="divide-y divide-[#edf2ef] px-5">
        {latest.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#556b63]">Belum ada aktivitas.</p>
        ) : (
          latest.map((event) => (
            <button
              key={event.id}
              type="button"
              onClick={() => onSelectTask(event.task_id)}
              className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-[#f8fcf9]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#e7f5ed] text-[#1e7356]">
                <EventTypeIcon type={event.type} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-[#132a23]">
                  {event.type} · {event.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[#556b63]">
                  {event.author} · {event.note}
                </span>
              </span>
              <span className="tabular-nums shrink-0 text-[11px] font-medium text-[#556b63]">
                {dayText(event.date)}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#72877f]" aria-hidden="true" />
            </button>
          ))
        )}
      </div>
    </section>
  );
}
