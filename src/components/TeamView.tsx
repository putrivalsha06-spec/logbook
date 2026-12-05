'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { initials } from '@/lib/services/logbook-service';
import { avatarColorClass } from '@/lib/ui/badges';
import type { Pic, Task } from '@/types/logbook';

export interface TeamViewProps {
  pics: Pic[];
  tasks: Task[];
  onEditPic: (pic: Pic) => void;
  onRequestDeletePic: (pic: Pic) => void;
}

export function TeamView({ pics, tasks, onEditPic, onRequestDeletePic }: TeamViewProps) {
  const sortedPics = [...pics].sort((a, b) => a.name.localeCompare(b.name, 'id'));

  return (
    <section
      aria-labelledby="team-panel-title"
      className="overflow-hidden rounded-xl border border-[#dce7e1] bg-white"
    >
      <div className="border-b border-[#edf2ef] px-5 py-4">
        <h2 id="team-panel-title" className="text-base font-bold tracking-tight text-[#132a23]">
          Daftar PIC
        </h2>
        <p className="mt-0.5 text-xs text-[#556b63]">
          Kelola PIC dan alamat email yang digunakan untuk draf pembaruan.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-[#e8efeb] bg-[#f4f8f6] text-[11px] font-bold text-[#4e675e]">
              <th scope="col" className="py-3 pl-5 pr-3">
                Nama PIC
              </th>
              <th scope="col" className="px-3 py-3">
                Email
              </th>
              <th scope="col" className="px-3 py-3">
                Tugas Aktif
              </th>
              <th scope="col" className="relative py-3 pl-3 pr-5 text-right">
                <span className="sr-only left-0 top-0">Tindakan</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf2ef] text-[#354d45]">
            {sortedPics.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-xs text-[#556b63]">
                  Belum ada PIC terdaftar.
                </td>
              </tr>
            ) : (
              sortedPics.map((pic) => {
                const assignedCount = tasks.filter((task) => task.picIds.includes(pic.id)).length;
                return (
                  <tr key={pic.id} data-testid={`pic-row-${pic.id}`} className="hover:bg-[#f8fcf9]">
                    <td className="py-3 pl-5 pr-3">
                      <span className="inline-flex items-center gap-2.5 font-semibold text-[#132a23]">
                        <span
                          aria-hidden="true"
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${avatarColorClass(
                            pic.name
                          )}`}
                        >
                          {initials(pic.name)}
                        </span>
                        <span>{pic.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[#415b52]">{pic.email}</td>
                    <td className="tabular-nums px-3 py-3 font-semibold text-[#234338]">
                      {assignedCount}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditPic(pic)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#dce7e1] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#234338] hover:bg-[#f4f7f5]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`delete-pic-${pic.id}`}
                          onClick={() => onRequestDeletePic(pic)}
                          aria-label={`Hapus PIC ${pic.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#fecdca] bg-[#fef3f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#b42318] hover:bg-[#fee4e2]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-[#edf2ef] px-5 py-3 text-xs text-[#556b63]">
        <span className="tabular-nums">{sortedPics.length} PIC</span>
      </div>
    </section>
  );
}
