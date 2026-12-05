import type { ComponentType } from 'react';
import {
  Building2,
  ClipboardList,
  FileText,
  LoaderCircle,
  LogOut,
  Wallet,
} from 'lucide-react';

export const CATEGORY_ICONS: ComponentType<{ className?: string }>[] = [
  LoaderCircle,
  LogOut,
  FileText,
  Building2,
  ClipboardList,
  Wallet,
];

const CATEGORY_BADGE_STYLES = [
  'bg-sky-50 text-sky-800 border-sky-200',
  'bg-violet-50 text-violet-800 border-violet-200',
  'bg-rose-50 text-rose-800 border-rose-200',
  'bg-teal-50 text-teal-800 border-teal-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-orange-50 text-orange-800 border-orange-200',
];

const STATUS_BADGE_STYLES: Record<string, string> = {
  Berjalan: 'bg-sky-50 text-sky-800 border-sky-200',
  Tertunda: 'bg-amber-50 text-amber-800 border-amber-200',
  Selesai: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const AVATAR_STYLES = [
  'bg-emerald-100 text-emerald-900',
  'bg-sky-100 text-sky-900',
  'bg-rose-100 text-rose-900',
  'bg-amber-100 text-amber-900',
  'bg-teal-100 text-teal-900',
  'bg-cyan-100 text-cyan-900',
];

export function categoryBadgeClass(categories: string[], category: string): string {
  const index = categories.indexOf(category);
  if (index === -1) return 'bg-slate-100 text-slate-700 border-slate-200';
  return CATEGORY_BADGE_STYLES[index % CATEGORY_BADGE_STYLES.length];
}

export function statusBadgeClass(status: string): string {
  return STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export function avatarColorClass(name: string): string {
  const sum = Array.from(name).reduce((acc, ch) => acc + (ch.codePointAt(0) || 0), 0);
  return AVATAR_STYLES[sum % AVATAR_STYLES.length];
}
