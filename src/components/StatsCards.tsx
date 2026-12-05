'use client';

import { CircleCheck, Clock3, Layers3, Timer } from 'lucide-react';
import type { Task } from '@/types/logbook';

export interface StatsCardsProps {
  tasks: Task[];
  activeStatus: string;
  onToggleStatus: (status: string) => void;
}

const STAT_DEFINITIONS = [
  {
    status: '',
    label: 'Total Pekerjaan',
    Icon: Layers3,
    iconBg: 'bg-emerald-50 text-emerald-700',
  },
  {
    status: 'Berjalan',
    label: 'Sedang Berjalan',
    Icon: Timer,
    iconBg: 'bg-sky-50 text-sky-700',
  },
  {
    status: 'Tertunda',
    label: 'Tertunda',
    Icon: Clock3,
    iconBg: 'bg-amber-50 text-amber-700',
  },
  {
    status: 'Selesai',
    label: 'Selesai',
    Icon: CircleCheck,
    iconBg: 'bg-emerald-50 text-emerald-700',
  },
] as const;

export function StatsCards({ tasks, activeStatus, onToggleStatus }: StatsCardsProps) {
  return (
    <section
      aria-label="Ringkasan status pekerjaan"
      className="grid grid-cols-2 gap-3.5 lg:grid-cols-4"
    >
      {STAT_DEFINITIONS.map(({ status, label, Icon, iconBg }) => {
        const count = tasks.filter((task) => !status || task.status === status).length;
        const pressed = Boolean(status) && activeStatus === status;

        return (
          <button
            key={label}
            type="button"
            data-testid={`stat-card-${status || 'all'}`}
            aria-pressed={pressed}
            onClick={() => onToggleStatus(status)}
            className={`flex items-center gap-3.5 rounded-xl border bg-white p-4 text-left transition-colors ${
              pressed
                ? 'border-[#1e7356] bg-[#f7fcfa] ring-1 ring-[#1e7356]'
                : 'border-[#dce7e1] hover:border-[#b3cfc0] hover:bg-[#fbfefd]'
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${iconBg}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-[#556b63]">{label}</span>
              <strong className="tabular-nums mt-0.5 block text-2xl font-extrabold tracking-tight text-[#132a23]">
                {count}
              </strong>
            </span>
          </button>
        );
      })}
    </section>
  );
}
