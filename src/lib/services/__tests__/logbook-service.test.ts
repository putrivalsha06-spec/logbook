import { describe, expect, it } from 'vitest';
import {
  buildTasksCsv,
  deleteEvent,
  deletePic,
  deleteTask,
  filterTasks,
  saveEvent,
  savePic,
  saveTask,
  taskKey,
  updateSettings,
  validateConfig,
} from '@/lib/services/logbook-service';
import type { LogBookConfig, LogBookDatabase, WorkspaceSettings } from '@/types/logbook';

function makeSeedConfig(): LogBookConfig {
  return {
    name: 'LogBook',
    operatorName: 'Tim Operasional',
    timezone: 'Asia/Jakarta',
    headOfficeEmail: 'kantor.pusat@example.test',
    categories: ['In Proses', 'Out Proses', 'Surrender Polis'],
    statuses: ['Berjalan', 'Tertunda', 'Selesai'],
    pics: [
      { id: 'p1', name: 'Nadia Putri', email: 'nadia@example.test' },
      { id: 'p2', name: 'Rizky Pratama', email: 'rizky@example.test' },
    ],
    tasks: [
      {
        id: 1,
        title: 'Verifikasi pengajuan polis baru',
        category: 'In Proses',
        details: 'Cek dokumen KTP dan SPPA',
        status: 'Berjalan',
        progress: 40,
        start: '2026-11-29',
        progress_date: '2026-12-01',
        finish: null,
        updated: '2026-12-01T08:00:00.000Z',
        picIds: ['p1', 'p2'],
      },
      {
        id: 2,
        title: 'Pengiriman dokumen polis',
        category: 'Out Proses',
        details: '',
        status: 'Berjalan',
        progress: 0,
        start: '2026-12-01',
        progress_date: null,
        finish: null,
        updated: '2026-12-01T09:00:00.000Z',
        picIds: ['p1'],
      },
    ],
    events: [
      {
        id: 'ev-1',
        task_id: 1,
        type: 'Progres',
        note: 'Validasi awal selesai',
        date: '2026-12-01',
        author: 'Nadia Putri',
        status: 'Berjalan',
        progress: 40,
        created: '2026-12-01T08:00:00.000Z',
        mail: null,
      },
    ],
  };
}

function splitConfig(cfg: LogBookConfig): { settings: WorkspaceSettings; data: LogBookDatabase } {
  return {
    settings: {
      name: cfg.name,
      operatorName: cfg.operatorName,
      timezone: cfg.timezone,
      headOfficeEmail: cfg.headOfficeEmail,
      categories: cfg.categories,
      statuses: cfg.statuses,
    },
    data: {
      pics: cfg.pics,
      tasks: cfg.tasks,
      events: cfg.events,
    },
  };
}

describe('logbook-service', () => {
  it('validates config, defaults operatorName, and backfills missing event ids', () => {
    const raw = makeSeedConfig() as unknown as Record<string, unknown>;
    delete raw.operatorName;
    const rawEvents = raw.events as Array<Record<string, unknown>>;
    delete rawEvents[0].id;

    const validated = validateConfig(raw);
    expect(validated.operatorName).toBe('Admin Operasional');
    expect(validated.events[0].id).toBeTruthy();

    expect(() => validateConfig({ timezone: 'Asia/Jakarta' })).toThrow(/tidak valid/i);
  });

  it('creates and updates tasks while enforcing date and PIC invariants', () => {
    const { settings, data } = splitConfig(makeSeedConfig());

    const created = saveTask(data, settings, {
      title: '  Follow up polis cabang  ',
      category: 'Surrender Polis',
      start: '2026-12-05',
      picIds: ['p2', 'p2'],
      details: '  Prioritas minggu ini  ',
    });

    expect(created.task.id).toBe(3);
    expect(taskKey(created.task.id)).toBe('AK-003');
    expect(created.task.picIds).toEqual(['p2']);
    expect(created.task.status).toBe('Berjalan');
    expect(created.task.progress).toBe(0);

    expect(() =>
      saveTask(
        created.data,
        settings,
        {
          title: 'Verifikasi pengajuan polis baru',
          category: 'In Proses',
          start: '2026-12-03',
          picIds: ['p1'],
          details: '',
        },
        1
      )
    ).toThrow(/riwayat pekerjaan/i);
  });

  it('cascade-deletes all events belonging to a deleted task', () => {
    const { data } = splitConfig(makeSeedConfig());
    const result = deleteTask(data, 1);

    expect(result.data.tasks.map((t) => t.id)).toEqual([2]);
    expect(result.data.events.some((e) => e.task_id === 1)).toBe(false);
    expect(result.deletedEvents).toBe(1);
    expect(() => deleteTask(result.data, 999)).toThrow(/tidak ditemukan/i);
  });

  it('saves PICs, rejects duplicate emails, blocks sole-PIC deletion, and cleans multi-PIC tasks', () => {
    const { data } = splitConfig(makeSeedConfig());

    const added = savePic(data, { name: 'Dimas Wijaya', email: 'DIMAS@EXAMPLE.TEST' });
    expect(added.pic.email).toBe('dimas@example.test');
    expect(added.data.pics).toHaveLength(3);

    expect(() =>
      savePic(added.data, { name: 'Duplikat', email: 'nadia@example.test' })
    ).toThrow(/sudah digunakan/i);

    // p1 is sole PIC on task 2 (AK-002), so deletion must be blocked
    expect(() => deletePic(added.data, 'p1')).toThrow(/AK-002/);

    // p2 shares task 1 with p1, so p2 can be deleted cleanly
    const afterDelete = deletePic(added.data, 'p2');
    expect(afterDelete.pics.some((p) => p.id === 'p2')).toBe(false);
    expect(afterDelete.tasks.find((t) => t.id === 1)?.picIds).toEqual(['p1']);
  });

  it('saves events with id and recalculates task state when deleting a wrong future progress entry', () => {
    const { settings, data } = splitConfig(makeSeedConfig());

    // Simulate user accidentally logging a typo year 2027-12-05 as Selesai (100%)
    const afterTypo = saveEvent(data, settings, 1, {
      type: 'Progres',
      author: 'p1',
      date: '2027-12-05',
      status: 'Selesai',
      progress: 100,
      finish: '2027-12-05',
      note: 'Salah input tahun',
    });

    const typoEvent = afterTypo.event;
    expect(typoEvent.id).toBeTruthy();
    expect(afterTypo.task.status).toBe('Selesai');
    expect(afterTypo.task.progress).toBe(100);
    expect(afterTypo.task.finish).toBe('2027-12-05');

    // Previously this locked normal dates like 2026-12-05
    expect(() =>
      saveEvent(afterTypo.data, settings, 1, {
        type: 'Progres',
        author: 'p1',
        date: '2026-12-05',
        status: 'Berjalan',
        progress: 60,
        note: 'Progres asli',
      })
    ).toThrow(/mendahului progres terakhir/i);

    // Deleting the typo event recalculates task back to ev-1 (40%, Berjalan, 2026-12-01, finish null)
    const afterDelete = deleteEvent(afterTypo.data, typoEvent.id);
    const revertedTask = afterDelete.tasks.find((t) => t.id === 1)!;
    expect(revertedTask.status).toBe('Berjalan');
    expect(revertedTask.progress).toBe(40);
    expect(revertedTask.progress_date).toBe('2026-12-01');
    expect(revertedTask.finish).toBeNull();

    // Now logging 2026-12-05 works again
    const recovered = saveEvent(afterDelete, settings, 1, {
      type: 'Progres',
      author: 'p2',
      date: '2026-12-05',
      status: 'Berjalan',
      progress: 75,
      note: 'Lanjut verifikasi',
    });
    expect(recovered.task.progress).toBe(75);
    expect(recovered.event.mail?.subject).toContain('[AK-001]');
    expect(recovered.event.mail?.body).not.toMatch(/[\u2013\u2014]/);

    // Deleting the remaining progress event ev-1 on task 1 resets it to Berjalan 0%
    const clearedAll = deleteEvent(recovered.data, recovered.event.id);
    const clearedTwice = deleteEvent(clearedAll, 'ev-1');
    const resetTask = clearedTwice.tasks.find((t) => t.id === 1)!;
    expect(resetTask.status).toBe('Berjalan');
    expect(resetTask.progress).toBe(0);
    expect(resetTask.progress_date).toBeNull();
    expect(resetTask.finish).toBeNull();
  });

  it('validates follow-up recipient email and workspace settings', () => {
    const { settings, data } = splitConfig(makeSeedConfig());

    const followup = saveEvent(data, settings, 2, {
      type: 'Follow-up',
      author: 'p1',
      date: '2026-12-05',
      recipient: 'pusat@example.test',
      note: 'Mohon update SLA',
    });
    expect(followup.event.mail?.recipients).toContain('pusat@example.test');
    expect(followup.task.progress).toBe(0);

    const updated = updateSettings(settings, {
      name: 'LogBook Ops',
      operatorName: 'Putri Valsha',
      headOfficeEmail: 'HO@KANTORPUSAT.CO.ID',
    });
    expect(updated.name).toBe('LogBook Ops');
    expect(updated.operatorName).toBe('Putri Valsha');
    expect(updated.headOfficeEmail).toBe('ho@kantorpusat.co.id');

    expect(() =>
      updateSettings(settings, {
        name: 'LogBook',
        operatorName: 'Admin',
        headOfficeEmail: 'bukan-email',
      })
    ).toThrow(/email/i);
  });

  it('filters tasks by query/category/status and exports formula-safe CSV including Deskripsi', () => {
    const { data } = splitConfig(makeSeedConfig());
    const maliciousTask = saveTask(data, splitConfig(makeSeedConfig()).settings, {
      title: '=HYPERLINK("http://evil")',
      category: 'In Proses',
      start: '2026-12-05',
      picIds: ['p1'],
      details: '+SUM(1,2), catatan "khusus"',
    });

    const filtered = filterTasks(maliciousTask.data, {
      category: 'In Proses',
      status: 'Berjalan',
      query: 'ak-003',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(3);

    const csv = buildTasksCsv(filtered);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Deskripsi');
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(csv).toContain(`"'+SUM(1,2), catatan ""khusus"""`);
  });
});
