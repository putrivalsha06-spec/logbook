'use client';

import { LayoutDashboard, Settings2, UsersRound, X } from 'lucide-react';
import { initials } from '@/lib/services/logbook-service';
import { CATEGORY_ICONS } from '@/lib/ui/badges';
import type { Task } from '@/types/logbook';

export type NavView = 'dashboard' | 'category' | 'team' | 'settings';

export interface SidebarProps {
  workspaceName: string;
  operatorName: string;
  storageSource: 'local' | 'seed';
  categories: string[];
  tasks: Task[];
  activeView: NavView;
  activeCategory: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: NavView, category?: string) => void;
  onBrandReset: () => void;
}

export function Sidebar({
  workspaceName,
  operatorName,
  storageSource,
  categories,
  tasks,
  activeView,
  activeCategory,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onBrandReset,
}: SidebarProps) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') || '';
  const logoSrc = basePath ? `${basePath}/logo.png` : './logo.png';
  const brandHref = basePath ? `${basePath}/` : './';

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-[#102b24]/55 lg:hidden"
        />
      )}

      <aside
        id="sidebar"
        aria-label="Navigasi utama"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between bg-[#103b36] text-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 visible' : '-translate-x-full invisible lg:visible'
        }`}
      >
        <div className="flex flex-col overflow-y-auto px-3.5 py-4">
          <div className="mb-5 flex items-center justify-between gap-2 px-1.5">
            <a
              href={brandHref}
              onClick={(event) => {
                event.preventDefault();
                onBrandReset();
              }}
              aria-label={`${workspaceName}, kembali ke ringkasan`}
              className="flex items-center gap-3 rounded-lg p-1 text-left transition-colors hover:bg-white/10"
            >
              <img
                src={logoSrc}
                alt=""
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-lg bg-white/95 object-contain p-0.5"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold tracking-tight text-white">
                  {workspaceName}
                </span>
                <span className="block text-[11px] font-medium text-[#a7d6c3]">
                  Monitor Operasional
                </span>
              </span>
            </a>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-[#c7eadb] hover:bg-white/10 lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Menu utama" className="space-y-5">
            <div>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8fc4b0]">
                Menu Utama
              </p>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                aria-current={activeView === 'dashboard' ? 'page' : undefined}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                  activeView === 'dashboard'
                    ? 'bg-[#1b5e51] text-white'
                    : 'text-[#d8ede4] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ringkasan</span>
                </span>
                <span className="tabular-nums rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-bold">
                  {tasks.length}
                </span>
              </button>
            </div>

            <div>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8fc4b0]">
                Kategori Pekerjaan
              </p>
              <div className="space-y-0.5">
                {categories.map((category, index) => {
                  const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
                  const active = activeView === 'category' && activeCategory === category;
                  const count = tasks.filter((task) => task.category === category).length;

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => onNavigate('category', category)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1b5e51] font-semibold text-white'
                          : 'text-[#d8ede4] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{category}</span>
                      </span>
                      <span className="tabular-nums shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] text-[#d0eee0]">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8fc4b0]">
                Pengaturan
              </p>
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('team')}
                  aria-current={activeView === 'team' ? 'page' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    activeView === 'team'
                      ? 'bg-[#1b5e51] font-semibold text-white'
                      : 'text-[#d8ede4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <UsersRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Tim & PIC</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  aria-current={activeView === 'settings' ? 'page' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    activeView === 'settings'
                      ? 'bg-[#1b5e51] font-semibold text-white'
                      : 'text-[#d8ede4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Pengaturan & Data</span>
                </button>
              </div>
            </div>
          </nav>
        </div>

        <div className="border-t border-white/10 p-3.5">
          <div className="flex items-center gap-2.5 rounded-lg bg-[#164942] px-3 py-2.5">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#b7edd0] text-xs font-extrabold text-[#103b36]"
            >
              {initials(operatorName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{operatorName}</p>
              <p className="truncate text-[11px] text-[#a7d6c3]">
                {storageSource === 'local' ? 'Tersimpan di browser' : 'Data awal config.json'}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
