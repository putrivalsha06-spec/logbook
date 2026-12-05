'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Menu,
  PanelLeft,
  Plus,
  Upload,
} from 'lucide-react';
import { ActivityPanel } from '@/components/ActivityPanel';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EventFormDialog } from '@/components/EventFormDialog';
import { PicFormDialog } from '@/components/PicFormDialog';
import { SettingsDataView } from '@/components/SettingsDataView';
import { Sidebar, type NavView } from '@/components/Sidebar';
import { StatsCards } from '@/components/StatsCards';
import { TaskDetailDialog } from '@/components/TaskDetailDialog';
import { TaskFormDialog } from '@/components/TaskFormDialog';
import { TaskTable } from '@/components/TaskTable';
import { TeamView } from '@/components/TeamView';
import {
  assignedPics,
  buildTasksCsv,
  deleteEvent,
  deletePic,
  deleteTask,
  filterTasks,
  getBlockingTasksForPic,
  longDateText,
  recentActivity,
  saveEvent,
  savePic,
  saveTask,
  taskKey,
  todayInTimezone,
  updateSettings,
  validateConfig,
} from '@/lib/services/logbook-service';
import {
  exportConfigText,
  importConfigText,
  loadWorkspaceConfig,
  mergeConfig,
  readStoredConfig,
  resetToSeedConfig,
  STORAGE_KEY,
  triggerDownload,
  writeStoredConfig,
} from '@/lib/storage/logbook-storage';
import type {
  EventFormInput,
  EventType,
  LogBookConfig,
  LogEvent,
  Pic,
  PicFormInput,
  SettingsFormInput,
  TaskFormInput,
  TaskView,
} from '@/types/logbook';

type PendingConfirm =
  | { kind: 'delete-task'; task: TaskView }
  | { kind: 'delete-event'; event: LogEvent }
  | { kind: 'delete-pic'; pic: Pic }
  | { kind: 'import-config'; text: string; fileName: string }
  | { kind: 'reset-seed' }
  | null;

export function LogBookWorkspace() {
  const [config, setConfig] = useState<LogBookConfig | null>(null);
  const [storageSource, setStorageSource] = useState<'local' | 'seed'>('seed');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');

  const [view, setView] = useState<NavView>('dashboard');
  const [category, setCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [detailTaskId, setDetailTaskId] = useState<number | null>(null);
  const [taskModal, setTaskModal] = useState<{ open: boolean; editing: TaskView | null }>({
    open: false,
    editing: null,
  });
  const [picModal, setPicModal] = useState<{ open: boolean; editing: Pic | null }>({
    open: false,
    editing: null,
  });
  const [eventModal, setEventModal] = useState<{ open: boolean; type: EventType }>({
    open: false,
    type: 'Progres',
  });
  const [confirmState, setConfirmState] = useState<PendingConfirm>(null);

  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkedDeepLinkRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 4800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await loadWorkspaceConfig();
        if (cancelled) return;
        setConfig(result.config);
        setStorageSource(result.source);
        setLoadState('ready');
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'config.json tidak dapat dimuat.'
        );
        setLoadState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loadState !== 'ready' || !config || checkedDeepLinkRef.current) return;
    checkedDeepLinkRef.current = true;

    const rawTaskParam = new URLSearchParams(window.location.search).get('tugas');
    if (!rawTaskParam) return;

    if (!/^\d+$/.test(rawTaskParam)) {
      showToast('Parameter ?tugas tidak valid.');
      return;
    }

    const numericId = Number(rawTaskParam);
    const exists = config.tasks.some((task) => task.id === numericId);
    if (exists) {
      setDetailTaskId(numericId);
    } else {
      showToast(`Pekerjaan ${taskKey(numericId)} tidak ditemukan di penyimpanan browser ini.`);
    }
  }, [loadState, config, showToast]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const synced = readStoredConfig();
      if (synced) {
        setConfig(synced);
        setStorageSource('local');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persistConfig = useCallback((next: LogBookConfig) => {
    writeStoredConfig(next);
    setConfig(next);
    setStorageSource('local');
  }, []);

  const today = useMemo(
    () => todayInTimezone(config?.timezone || 'Asia/Jakarta'),
    [config?.timezone]
  );

  const scopedTasks = useMemo(() => {
    if (!config) return [];
    if (view === 'category' && category) {
      return config.tasks.filter((task) => task.category === category);
    }
    return config.tasks;
  }, [config, view, category]);

  const filteredTaskViews = useMemo(() => {
    if (!config) return [];
    return filterTasks(config, {
      category: view === 'category' ? category : category,
      status: statusFilter,
      query,
    });
  }, [config, view, category, statusFilter, query]);

  const activityItems = useMemo(() => {
    if (!config) return [];
    return recentActivity(config, view === 'category' ? category : undefined);
  }, [config, view, category]);

  const selectedTaskView: TaskView | null = useMemo(() => {
    if (!config || detailTaskId === null) return null;
    const found = config.tasks.find((task) => task.id === detailTaskId);
    if (!found) return null;
    return {
      ...found,
      pics: assignedPics(config.pics, found.picIds),
    };
  }, [config, detailTaskId]);

  const selectedTaskEvents = useMemo(() => {
    if (!config || !selectedTaskView) return [];
    return config.events
      .filter((event) => event.task_id === selectedTaskView.id)
      .sort((a, b) => b.created.localeCompare(a.created));
  }, [config, selectedTaskView]);

  const handleManualConfigUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateConfig(JSON.parse(text.replace(/^\uFEFF/, '')));
      persistConfig(parsed);
      setLoadError('');
      setLoadState('ready');
    } catch (err) {
      setLoadError(
        err instanceof SyntaxError
          ? 'File ini berisi JSON yang tidak valid. Pilih config.json LogBook.'
          : err instanceof Error
            ? err.message
            : 'Gagal memuat config.json.'
      );
    }
  };

  const handleNavigate = (nextView: NavView, nextCategory = '') => {
    setView(nextView);
    setCategory(nextCategory);
    setStatusFilter('');
    setQuery('');
    setPage(1);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrandReset = () => {
    handleNavigate('dashboard', '');
    setDetailTaskId(null);
  };

  const handleSaveTask = (input: TaskFormInput, taskId?: number) => {
    if (!config) return;
    const result = saveTask(config, config, input, taskId);
    persistConfig(mergeConfig(config, result.data));
    setTaskModal({ open: false, editing: null });
    setDetailTaskId(result.task.id);
    showToast('Pekerjaan tersimpan.');
  };

  const handleSavePic = (input: PicFormInput, picId?: string) => {
    if (!config) return;
    const result = savePic(config, input, picId);
    persistConfig(mergeConfig(config, result.data));
    setPicModal({ open: false, editing: null });
    if (view !== 'team') {
      setView('team');
      setCategory('');
    }
    showToast('PIC tersimpan.');
  };

  const handleSaveEvent = (taskId: number, input: EventFormInput) => {
    if (!config) return;
    const result = saveEvent(config, config, taskId, input);
    persistConfig(mergeConfig(config, result.data));
    setEventModal((prev) => ({ ...prev, open: false }));
    setDetailTaskId(taskId);
    showToast('Pembaruan tersimpan. Draf email tersedia di riwayat.');
  };

  const handleRequestDeletePic = (pic: Pic) => {
    if (!config) return;
    const blocking = getBlockingTasksForPic(config, pic.id);
    if (blocking.length > 0) {
      const keys = blocking.map((task) => taskKey(task.id)).join(', ');
      showToast(`PIC tidak dapat dihapus karena menjadi satu-satunya PIC pada: ${keys}.`);
      return;
    }
    setConfirmState({ kind: 'delete-pic', pic });
  };

  const handleConfirmAction = async () => {
    if (!confirmState || !config) return;
    const pending = confirmState;
    setConfirmState(null);

    try {
      if (pending.kind === 'delete-task') {
        const result = deleteTask(config, pending.task.id);
        persistConfig(mergeConfig(config, result.data));
        setDetailTaskId(null);
        showToast(
          `Pekerjaan ${taskKey(pending.task.id)} dan ${result.deletedEvents} riwayat terkait dihapus.`
        );
        return;
      }

      if (pending.kind === 'delete-event') {
        const nextData = deleteEvent(config, pending.event.id);
        persistConfig(mergeConfig(config, nextData));
        showToast('Riwayat dihapus dan status pekerjaan diperbarui.');
        return;
      }

      if (pending.kind === 'delete-pic') {
        const nextData = deletePic(config, pending.pic.id);
        persistConfig(mergeConfig(config, nextData));
        showToast(`PIC ${pending.pic.name} dihapus.`);
        return;
      }

      if (pending.kind === 'import-config') {
        const imported = importConfigText(pending.text);
        setConfig(imported);
        setStorageSource('local');
        setDetailTaskId(null);
        setPage(1);
        showToast(`Data berhasil diimpor dari ${pending.fileName}.`);
        return;
      }

      if (pending.kind === 'reset-seed') {
        const seed = await resetToSeedConfig();
        setConfig(seed);
        setStorageSource('seed');
        setDetailTaskId(null);
        setPage(1);
        showToast('Data dikembalikan ke config.json awal.');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Tindakan gagal dijalankan.');
    }
  };

  const handleSaveSettings = (input: SettingsFormInput) => {
    if (!config) return;
    const nextSettings = updateSettings(config, input);
    persistConfig({
      ...config,
      ...nextSettings,
    });
    showToast('Pengaturan ruang kerja tersimpan.');
  };

  const handleExportCsv = () => {
    const csv = buildTasksCsv(filteredTaskViews);
    triggerDownload('pekerjaan-logbook.csv', csv, 'text/csv;charset=utf-8');
  };

  const handleExportConfig = () => {
    if (!config) return;
    triggerDownload(
      'config.json',
      exportConfigText(config),
      'application/json;charset=utf-8'
    );
    showToast('Snapshot config.json berhasil diunduh.');
  };

  if (loadState === 'loading') {
    return (
      <div className="min-h-screen bg-[#f4f7f5] p-6 lg:pl-72">
        <div className="mx-auto max-w-6xl space-y-5 animate-pulse">
          <div className="h-12 rounded-xl border border-[#dce7e1] bg-white" />
          <div className="h-24 rounded-xl border border-[#dce7e1] bg-white" />
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-24 rounded-xl border border-[#dce7e1] bg-white" />
            ))}
          </div>
          <div className="h-80 rounded-xl border border-[#dce7e1] bg-white" />
        </div>
      </div>
    );
  }

  if (loadState === 'error' || !config) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] p-5">
        <section className="w-full max-w-md rounded-xl border border-[#dce7e1] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-[#132a23]">Buka LogBook</h1>
          <p role="status" className="mt-2 text-sm leading-relaxed text-[#455e55]">
            {loadError || 'Pilih file config.json LogBook untuk memulai.'}
          </p>
          <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#8fc4b0] bg-[#f6faf8] px-4 py-3 text-xs font-semibold text-[#175e45] hover:bg-[#edf6f1]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Pilih config.json</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleManualConfigUpload}
              className="sr-only"
            />
          </label>
        </section>
      </main>
    );
  }

  const breadcrumbLabel =
    view === 'team'
      ? 'Tim & PIC'
      : view === 'settings'
        ? 'Pengaturan & Data'
        : view === 'category'
          ? category
          : 'Ringkasan';

  const headerTitle =
    view === 'team'
      ? 'Tim & PIC'
      : view === 'settings'
        ? 'Pengaturan & Data'
        : view === 'category'
          ? category
          : 'Ringkasan Pekerjaan';

  const headerDescription =
    view === 'team'
      ? 'Kelola penanggung jawab dan alamat email untuk draf pemberitahuan.'
      : view === 'settings'
        ? 'Atur ruang kerja, email kantor pusat, dan ekspor atau reset snapshot config.json.'
        : view === 'category'
          ? 'Pantau status, progres, dan riwayat tindak lanjut dalam kategori ini.'
          : 'Pantau status, progres, dan tindak lanjut pekerjaan tim Anda.';

  const confirmDialogConfig = (() => {
    if (!confirmState) return null;
    if (confirmState.kind === 'delete-task') {
      return {
        title: `Hapus ${taskKey(confirmState.task.id)}?`,
        description: `Pekerjaan "${confirmState.task.title}" beserta seluruh riwayatnya akan dihapus dari penyimpanan browser ini.`,
        confirmLabel: 'Hapus Pekerjaan',
        danger: true,
      };
    }
    if (confirmState.kind === 'delete-event') {
      return {
        title: 'Hapus riwayat pekerjaan?',
        description:
          confirmState.event.type === 'Progres'
            ? 'Entri progres ini akan dihapus dan status serta persentase pekerjaan akan dihitung ulang dari progres sebelumnya.'
            : `Entri ${confirmState.event.type} tanggal ${confirmState.event.date} akan dihapus dari riwayat.`,
        confirmLabel: 'Hapus Riwayat',
        danger: true,
      };
    }
    if (confirmState.kind === 'delete-pic') {
      return {
        title: `Hapus PIC ${confirmState.pic.name}?`,
        description:
          'PIC ini akan dihapus dari daftar tim dan dilepaskan dari pekerjaan yang masih memiliki PIC lain.',
        confirmLabel: 'Hapus PIC',
        danger: true,
      };
    }
    if (confirmState.kind === 'import-config') {
      return {
        title: 'Timpa data lokal dengan file impor?',
        description: `Data browser saat ini akan diganti dengan isi dari "${confirmState.fileName}".`,
        confirmLabel: 'Impor Data',
        danger: false,
      };
    }
    return {
      title: 'Reset ke data awal config.json?',
      description:
        'Semua perubahan yang tersimpan di browser ini akan dihapus dan diganti dengan config.json bawaan.',
      confirmLabel: 'Reset Data',
      danger: true,
    };
  })();

  return (
    <div className="min-h-screen bg-[#f4f7f5]">
      <Sidebar
        workspaceName={config.name}
        operatorName={config.operatorName}
        storageSource={storageSource}
        categories={config.categories}
        tasks={config.tasks}
        activeView={view}
        activeCategory={category}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={handleNavigate}
        onBrandReset={handleBrandReset}
      />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#dce7e1] bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#556b63]">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              aria-controls="sidebar"
              aria-expanded={mobileOpen}
              className="rounded-lg border border-[#dce7e1] p-1.5 text-[#132a23] hover:bg-[#f4f7f5] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <PanelLeft className="hidden h-4 w-4 text-[#556b63] sm:block" aria-hidden="true" />
            <span className="hidden sm:inline">Ruang Kerja</span>
            <ChevronRight className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
            <strong id="breadcrumb" className="truncate font-bold text-[#132a23]">
              {breadcrumbLabel}
            </strong>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-[#4a6259] sm:inline-flex">
              <CalendarDays className="h-3.5 w-3.5 text-[#1e7356]" aria-hidden="true" />
              <span>{longDateText(today)}</span>
            </span>

            <button
              type="button"
              aria-label="Lihat aktivitas terbaru"
              title="Aktivitas terbaru"
              onClick={() => {
                if (view === 'team' || view === 'settings') {
                  handleNavigate('dashboard', '');
                  setTimeout(() => {
                    document
                      .getElementById('activity-panel')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 50);
                } else {
                  document
                    .getElementById('activity-panel')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="grid h-8 w-8 place-items-center rounded-lg border border-[#dce7e1] bg-white text-[#29443b] hover:bg-[#f4f7f5]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#185245] bg-[#13463d] px-5 py-5 text-white">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9ad5bc]">
                Dashboard Operasional
              </p>
              <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                {headerTitle}
              </h1>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#d7efe4]">
                {headerDescription}
              </p>
            </div>

            {view === 'team' ? (
              <button
                type="button"
                data-testid="primary-cta-btn"
                onClick={() => setPicModal({ open: true, editing: null })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#103b36] hover:bg-[#eaf6ef]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah PIC</span>
              </button>
            ) : view !== 'settings' ? (
              <button
                type="button"
                data-testid="primary-cta-btn"
                onClick={() => setTaskModal({ open: true, editing: null })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#103b36] hover:bg-[#eaf6ef]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Pekerjaan</span>
              </button>
            ) : null}
          </section>

          {view === 'team' ? (
            <TeamView
              pics={config.pics}
              tasks={config.tasks}
              onEditPic={(pic) => setPicModal({ open: true, editing: pic })}
              onRequestDeletePic={handleRequestDeletePic}
            />
          ) : view === 'settings' ? (
            <SettingsDataView
              settings={config}
              storageSource={storageSource}
              taskCount={config.tasks.length}
              picCount={config.pics.length}
              eventCount={config.events.length}
              onSaveSettings={handleSaveSettings}
              onExportConfig={handleExportConfig}
              onRequestImportConfig={(text, fileName) =>
                setConfirmState({ kind: 'import-config', text, fileName })
              }
              onRequestResetSeed={() => setConfirmState({ kind: 'reset-seed' })}
            />
          ) : (
            <>
              <StatsCards
                tasks={scopedTasks}
                activeStatus={statusFilter}
                onToggleStatus={(nextStatus) => {
                  setStatusFilter((current) => (current === nextStatus ? '' : nextStatus));
                  setPage(1);
                }}
              />

              <TaskTable
                tasks={filteredTaskViews}
                totalCount={scopedTasks.length}
                categories={config.categories}
                statuses={config.statuses}
                selectedCategory={category}
                selectedStatus={statusFilter}
                query={query}
                page={page}
                pageSize={pageSize}
                hideCategoryFilter={view === 'category'}
                onQueryChange={(nextQuery) => {
                  setQuery(nextQuery);
                  setPage(1);
                }}
                onCategoryChange={(nextCategory) => {
                  setCategory(nextCategory);
                  setView(nextCategory ? 'category' : 'dashboard');
                  setPage(1);
                }}
                onStatusChange={(nextStatus) => {
                  setStatusFilter(nextStatus);
                  setPage(1);
                }}
                onResetFilters={() => {
                  setQuery('');
                  setStatusFilter('');
                  if (view !== 'category') setCategory('');
                  setPage(1);
                }}
                onPageChange={setPage}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
                onSelectTask={(id) => setDetailTaskId(id)}
                onExportCsv={handleExportCsv}
              />

              <ActivityPanel
                events={activityItems}
                onSelectTask={(taskId) => setDetailTaskId(taskId)}
              />
            </>
          )}
        </main>
      </div>

      <TaskDetailDialog
        task={selectedTaskView}
        events={selectedTaskEvents}
        categories={config.categories}
        onClose={() => setDetailTaskId(null)}
        onAddEvent={(type) => setEventModal({ open: true, type })}
        onEditTask={() => {
          if (!selectedTaskView) return;
          setTaskModal({ open: true, editing: selectedTaskView });
        }}
        onRequestDeleteTask={(task) => setConfirmState({ kind: 'delete-task', task })}
        onRequestDeleteEvent={(event) => setConfirmState({ kind: 'delete-event', event })}
      />

      <TaskFormDialog
        open={taskModal.open}
        editingTask={taskModal.editing}
        pics={config.pics}
        categories={config.categories}
        defaultCategory={category}
        today={today}
        onClose={() => setTaskModal({ open: false, editing: null })}
        onBackToDetail={() => setTaskModal({ open: false, editing: null })}
        onCreatePicFirst={() => {
          setTaskModal({ open: false, editing: null });
          setPicModal({ open: true, editing: null });
        }}
        onSubmit={handleSaveTask}
      />

      <PicFormDialog
        open={picModal.open}
        editingPic={picModal.editing}
        onClose={() => setPicModal({ open: false, editing: null })}
        onSubmit={handleSavePic}
      />

      <EventFormDialog
        open={eventModal.open}
        type={eventModal.type}
        task={selectedTaskView}
        statuses={config.statuses}
        today={today}
        headOfficeEmail={config.headOfficeEmail}
        onClose={() => setEventModal((prev) => ({ ...prev, open: false }))}
        onBackToDetail={() => setEventModal((prev) => ({ ...prev, open: false }))}
        onSubmit={handleSaveEvent}
      />

      <ConfirmDialog
        open={Boolean(confirmDialogConfig)}
        title={confirmDialogConfig?.title || ''}
        description={confirmDialogConfig?.description || ''}
        confirmLabel={confirmDialogConfig?.confirmLabel || 'Konfirmasi'}
        danger={confirmDialogConfig?.danger ?? true}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {toastMessage && (
        <div
          role="status"
          data-testid="toast-banner"
          className="fixed right-4 bottom-4 z-50 max-w-sm rounded-lg bg-[#153f35] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
