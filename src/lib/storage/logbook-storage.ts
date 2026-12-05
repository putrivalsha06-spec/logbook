import { validateConfig } from '@/lib/services/logbook-service';
import type { LogBookConfig, LogBookDatabase, WorkspaceSettings } from '@/types/logbook';

export const STORAGE_KEY = 'logbook-v1';

export function getConfigUrl(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') || '';
  return basePath ? `${basePath}/config.json` : './config.json';
}

export function splitConfig(config: LogBookConfig): {
  settings: WorkspaceSettings;
  data: LogBookDatabase;
} {
  return {
    settings: {
      name: config.name,
      operatorName: config.operatorName,
      timezone: config.timezone,
      headOfficeEmail: config.headOfficeEmail,
      categories: config.categories,
      statuses: config.statuses,
    },
    data: {
      pics: config.pics,
      tasks: config.tasks,
      events: config.events,
    },
  };
}

export function mergeConfig(
  settings: WorkspaceSettings,
  data: LogBookDatabase
): LogBookConfig {
  return {
    ...settings,
    ...data,
  };
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  return window.localStorage;
}

export function readStoredConfig(storage: Storage | null = getStorage()): LogBookConfig | null {
  if (!storage) return null;
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return validateConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeStoredConfig(
  config: LogBookConfig,
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function clearStoredConfig(storage: Storage | null = getStorage()): void {
  if (!storage) return;
  storage.removeItem(STORAGE_KEY);
}

export async function loadSeedConfig(
  fetchImpl: typeof fetch = fetch
): Promise<LogBookConfig> {
  const response = await fetchImpl(getConfigUrl(), { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      'config.json tidak ditemukan. Letakkan di folder aplikasi atau pilih file secara manual.'
    );
  }
  return validateConfig(await response.json());
}

/**
 * Loads local browser overrides if saved; otherwise fetches fresh static config.json.
 * Keeping localStorage empty until first mutation lets updated server config.json propagate cleanly.
 */
export async function loadWorkspaceConfig(
  storage: Storage | null = getStorage(),
  fetchImpl: typeof fetch = fetch
): Promise<{ config: LogBookConfig; source: 'local' | 'seed' }> {
  const stored = readStoredConfig(storage);
  if (stored) {
    return { config: stored, source: 'local' };
  }
  const seed = await loadSeedConfig(fetchImpl);
  return { config: seed, source: 'seed' };
}

export function importConfigText(
  jsonText: string,
  storage: Storage | null = getStorage()
): LogBookConfig {
  const cleaned = jsonText.replace(/^\uFEFF/, '');
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('File ini berisi JSON yang tidak valid. Pilih file config.json LogBook.');
  }
  const validated = validateConfig(parsed);
  writeStoredConfig(validated, storage);
  return validated;
}

export function exportConfigText(config: LogBookConfig): string {
  return `${JSON.stringify(config, null, 2)}\n`;
}

export async function resetToSeedConfig(
  storage: Storage | null = getStorage(),
  fetchImpl: typeof fetch = fetch
): Promise<LogBookConfig> {
  clearStoredConfig(storage);
  return loadSeedConfig(fetchImpl);
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
