'use client';

import { ChevronLeft, ChevronRight, Download, Ellipsis, Layers3, ListFilter, RotateCcw, Search } from 'lucide-react';
import { dayText, initials, taskKey } from '@/lib/services/logbook-service';
import { avatarColorClass, categoryBadgeClass, statusBadgeClass } from '@/lib/ui/badges';
import type { TaskView } from '@/types/logbook';

export interface TaskTableProps {
  tasks: TaskView[];
  totalCount: number;
  categories: string[];
  statuses: string[];
  selectedCategory: string;
  selectedStatus: string;
  query: string;
  page: number;
  pageSize: number;
  hideCategoryFilter?: boolean;
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onStatusChange: (status: string) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSelectTask: (id: number) => void;
  onExportCsv: () => void;
}

export function TaskTable({
  tasks,
  totalCount,
  categories,
  statuses,
  selectedCategory,
  selectedStatus,
  query,
  page,
  pageSize,
  hideCategoryFilter = false,
  onQueryChange,
  onCategoryChange,
  onStatusChange,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onSelectTask,
  onExportCsv,
}: TaskTableProps) {
  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;
  const displayed = tasks.slice(offset, offset + pageSize);
  const hasFilters = Boolean(query.trim() || selectedStatus || (!hideCategoryFilter && selectedCategory));

  return (
    <section
      aria-labelledby="work-panel-title"
      className="overflow-hidden rounded-xl border border-[#dce7e1] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ef] px-5 py-4">
        <div>
          <h2 id="work-panel-title" className="text-base font-bold tracking-tight text-[#132a23]">
            Daftar Pekerjaan
          </h2>
          <p className="mt-0.5 text-xs text-[#556b63]">
            Kelola pekerjaan, pembaruan progres, dan tindak lanjut PIC.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ekspor CSV</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#edf2ef] bg-[#fafcfb] px-5 py-3">
        <label className="relative flex min-w-[220px] flex-1 items-center sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#627870]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari pekerjaan, ID, atau PIC..."
            aria-label="Cari pekerjaan, ID, atau PIC"
            className="h-9 w-full rounded-lg border border-[#dce7e1] bg-white pl-8 pr-3 text-xs text-[#132a23] placeholder:text-[#71867e] focus:border-[#1e7356] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          {!hideCategoryFilter && (
            <label className="relative flex items-center">
              <Layers3
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#627870]"
                aria-hidden="true"
              />
              <select
                aria-label="Filter kategori"
                value={selectedCategory}
                onChange={(event) => onCategoryChange(event.target.value)}
                className="h-9 rounded-lg border border-[#dce7e1] bg-white pl-8 pr-7 text-xs font-semibold text-[#29443b] focus:border-[#1e7356] focus:outline-none"
              >
                <option value="">Semua Kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="relative flex items-center">
            <ListFilter
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#627870]"
              aria-hidden="true"
            />
            <select
              aria-label="Filter status"
              value={selectedStatus}
              onChange={(event) => onStatusChange(event.target.value)}
              className="h-9 rounded-lg border border-[#dce7e1] bg-white pl-8 pr-7 text-xs font-semibold text-[#29443b] focus:border-[#1e7356] focus:outline-none"
            >
              <option value="">Semua Status</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#dce7e1] bg-white px-2.5 text-xs font-semibold text-[#3f5950] hover:bg-[#f0f5f2]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-[#e8efeb] bg-[#f4f8f6] text-[11px] font-bold text-[#4e675e]">
              <th scope="col" className="py-3 pl-5 pr-3">
                Pekerjaan
              </th>
              <th scope="col" className="px-3 py-3">
                Kategori
              </th>
              <th scope="col" className="px-3 py-3">
                PIC
              </th>
              <th scope="col" className="px-3 py-3">
                Status
              </th>
              <th scope="col" className="px-3 py-3">
                Progres
              </th>
              <th scope="col" className="px-3 py-3">
                Start
              </th>
              <th scope="col" className="px-3 py-3">
                Tgl. Progres
              </th>
              <th scope="col" className="px-3 py-3">
                Finish
              </th>
              <th scope="col" className="relative py-3 pl-3 pr-4">
                <span className="sr-only left-0 top-0">Tindakan</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#edf2ef] text-[#354d45]">
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-10 text-center whitespace-normal">
                  <p className="text-sm font-medium text-[#556b63]">
                    {totalCount === 0
                      ? 'Belum ada pekerjaan tercatat.'
                      : 'Tidak ada pekerjaan yang sesuai dengan filter saat ini.'}
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1e7356] hover:bg-[#f4f7f5]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tampilkan semua pekerjaan</span>
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              displayed.map((task) => {
                const leadPic = task.pics[0];
                return (
                  <tr
                    key={task.id}
                    data-testid={`task-row-${task.id}`}
                    className="transition-colors hover:bg-[#f8fcf9]"
                  >
                    <td className="py-3 pl-5 pr-3">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task.id)}
                        title={task.title}
                        className="block max-w-[235px] truncate text-left text-xs font-bold text-[#19352c] hover:text-[#1e7356] hover:underline"
                      >
                        {task.title}
                      </button>
                      <span className="tabular-nums mt-0.5 block text-[11px] font-medium text-[#627870]">
                        {taskKey(task.id)}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryBadgeClass(
                          categories,
                          task.category
                        )}`}
                      >
                        {task.category}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      {leadPic ? (
                        <span
                          className="inline-flex items-center gap-2 font-semibold text-[#213d34]"
                          title={task.pics.map((item) => item.name).join(', ')}
                        >
                          <span
                            aria-hidden="true"
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${avatarColorClass(
                              leadPic.name
                            )}`}
                          >
                            {initials(leadPic.name)}
                          </span>
                          <span>
                            {leadPic.name}
                            {task.pics.length > 1 ? ` +${task.pics.length - 1}` : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[#71867e]">-</span>
                      )}
                    </td>

                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                          task.status
                        )}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        <span>{task.status}</span>
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="block h-1.5 w-12 overflow-hidden rounded-full bg-[#e6eeea]"
                        >
                          <span
                            className="block h-full rounded-full bg-[#2e8d68]"
                            style={{ width: `${task.progress}%` }}
                          />
                        </span>
                        <span className="tabular-nums font-bold text-[#1f5643]">
                          {task.progress}%
                        </span>
                      </div>
                    </td>

                    <td className="tabular-nums px-3 py-3 text-[11px] text-[#455e55]">
                      {dayText(task.start)}
                    </td>
                    <td className="tabular-nums px-3 py-3 text-[11px] text-[#455e55]">
                      {dayText(task.progress_date)}
                    </td>
                    <td className="tabular-nums px-3 py-3 text-[11px] text-[#455e55]">
                      {dayText(task.finish)}
                    </td>

                    <td className="py-3 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task.id)}
                        aria-label={`Lihat detail ${task.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-[#455e55] hover:border-[#dce7e1] hover:bg-[#f4f7f5]"
                      >
                        <Ellipsis className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ef] px-5 py-3 text-xs text-[#556b63]">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            {tasks.length > 0
              ? `Menampilkan ${offset + 1} - ${offset + displayed.length} dari ${tasks.length} pekerjaan`
              : '0 pekerjaan'}
          </span>

          <label className="inline-flex items-center gap-1.5 text-[11px]">
            <span>Baris:</span>
            <select
              aria-label="Jumlah baris per halaman"
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="rounded border border-[#dce7e1] bg-white px-1.5 py-1 text-[11px] font-semibold text-[#234338]"
            >
              <option value={6}>6</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Halaman sebelumnya"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="grid h-7 w-7 place-items-center rounded-md border border-[#dce7e1] bg-white text-[#2f4b41] hover:bg-[#f4f7f5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span
            aria-current="page"
            title={`Halaman ${safePage} dari ${totalPages}`}
            className="tabular-nums grid h-7 min-w-7 place-items-center rounded-md border border-[#bfe1cf] bg-[#e3f4eb] px-2 text-xs font-bold text-[#175e45]"
          >
            {safePage}
          </span>

          <button
            type="button"
            aria-label="Halaman berikutnya"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="grid h-7 w-7 place-items-center rounded-md border border-[#dce7e1] bg-white text-[#2f4b41] hover:bg-[#f4f7f5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
