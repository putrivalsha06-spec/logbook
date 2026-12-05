'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Download, RotateCcw, Upload } from 'lucide-react';
import type { SettingsFormInput, WorkspaceSettings } from '@/types/logbook';

export interface SettingsDataViewProps {
  settings: WorkspaceSettings;
  storageSource: 'local' | 'seed';
  taskCount: number;
  picCount: number;
  eventCount: number;
  onSaveSettings: (input: SettingsFormInput) => void;
  onExportConfig: () => void;
  onRequestImportConfig: (fileText: string, fileName: string) => void;
  onRequestResetSeed: () => void;
}

export function SettingsDataView({
  settings,
  storageSource,
  taskCount,
  picCount,
  eventCount,
  onSaveSettings,
  onExportConfig,
  onRequestImportConfig,
  onRequestResetSeed,
}: SettingsDataViewProps) {
  const [name, setName] = useState(settings.name);
  const [operatorName, setOperatorName] = useState(settings.operatorName);
  const [headOfficeEmail, setHeadOfficeEmail] = useState(settings.headOfficeEmail);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setName(settings.name);
    setOperatorName(settings.operatorName);
    setHeadOfficeEmail(settings.headOfficeEmail);
    setError('');
  }, [settings]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      onSaveSettings({ name, operatorName, headOfficeEmail });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onRequestImportConfig(text, file.name);
    } catch {
      setError('Gagal membaca file config.json.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <section
        aria-labelledby="workspace-settings-title"
        className="rounded-xl border border-[#dce7e1] bg-white p-5"
      >
        <h2 id="workspace-settings-title" className="text-base font-bold text-[#132a23]">
          Pengaturan Ruang Kerja
        </h2>
        <p className="mt-1 text-xs text-[#556b63]">
          Atur identitas ruang kerja dan email default untuk follow-up ke kantor pusat.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Nama ruang kerja</span>
            <input
              name="workspaceName"
              maxLength={80}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#1f3b32]">Nama operator aktif</span>
            <input
              name="operatorName"
              maxLength={80}
              required
              value={operatorName}
              onChange={(event) => setOperatorName(event.target.value)}
              className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#1f3b32]">
              Email default kantor pusat
            </span>
            <input
              type="email"
              name="headOfficeEmail"
              maxLength={254}
              placeholder="kantor.pusat@example.test"
              value={headOfficeEmail}
              onChange={(event) => setHeadOfficeEmail(event.target.value)}
              className="w-full rounded-lg border border-[#d6e4dc] px-3 py-2 text-xs text-[#132a23] focus:border-[#1e7356] focus:outline-none"
            />
          </label>

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#b42318]">
              {error}
            </p>
          )}

          <div className="pt-1">
            <button
              type="submit"
              data-testid="save-settings-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e7356] px-4 py-2 text-xs font-semibold text-white hover:bg-[#175c45]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </form>
      </section>

      <section
        aria-labelledby="data-sync-title"
        className="rounded-xl border border-[#dce7e1] bg-white p-5"
      >
        <h2 id="data-sync-title" className="text-base font-bold text-[#132a23]">
          Penyimpanan & Sinkronisasi config.json
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#556b63]">
          Perubahan disimpan di <code className="rounded bg-[#f0f5f2] px-1 py-0.5">localStorage</code>{' '}
          browser ini. Ekspor <code className="rounded bg-[#f0f5f2] px-1 py-0.5">config.json</code>{' '}
          untuk mencadangkan atau membagikan snapshot data ke perangkat lain.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-lg border border-[#e8efeb] bg-[#f6faf8] p-3">
          <div>
            <span className="block text-[11px] font-semibold text-[#5b7168]">Pekerjaan</span>
            <strong className="tabular-nums text-base font-extrabold text-[#132a23]">
              {taskCount}
            </strong>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-[#5b7168]">PIC</span>
            <strong className="tabular-nums text-base font-extrabold text-[#132a23]">
              {picCount}
            </strong>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-[#5b7168]">Riwayat</span>
            <strong className="tabular-nums text-base font-extrabold text-[#132a23]">
              {eventCount}
            </strong>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#3f5950]">
          Status saat ini:{' '}
          <strong className="font-semibold text-[#132a23]">
            {storageSource === 'local'
              ? 'Menggunakan data perubahan lokal di browser'
              : 'Menggunakan data awal config.json dari server'}
          </strong>
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportConfig}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ekspor config.json</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce7e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#234338] hover:bg-[#f4f7f5]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Impor config.json</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Pilih file config.json untuk diimpor"
          />

          <button
            type="button"
            disabled={storageSource === 'seed'}
            onClick={onRequestResetSeed}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#fecdca] bg-[#fef3f2] px-3.5 py-2 text-xs font-semibold text-[#b42318] hover:bg-[#fee4e2] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset ke Data Awal</span>
          </button>
        </div>
      </section>
    </div>
  );
}
