import { describe, expect, it } from 'vitest';
import {
  exportConfigText,
  importConfigText,
  loadWorkspaceConfig,
  resetToSeedConfig,
  STORAGE_KEY,
  writeStoredConfig,
} from '@/lib/storage/logbook-storage';
import type { LogBookConfig } from '@/types/logbook';

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const SAMPLE_CONFIG: LogBookConfig = {
  name: 'LogBook',
  operatorName: 'Admin Operasional',
  timezone: 'Asia/Jakarta',
  headOfficeEmail: '',
  categories: ['In Proses'],
  statuses: ['Berjalan', 'Tertunda', 'Selesai'],
  pics: [{ id: 'p1', name: 'Nadia Putri', email: 'nadia@example.test' }],
  tasks: [],
  events: [],
};

describe('logbook-storage', () => {
  it('loads seed config when localStorage is empty and prefers localStorage when saved', async () => {
    const storage = makeMemoryStorage();
    const mockFetch = (async () =>
      new Response(JSON.stringify(SAMPLE_CONFIG), { status: 200 })) as typeof fetch;

    const firstLoad = await loadWorkspaceConfig(storage, mockFetch);
    expect(firstLoad.source).toBe('seed');
    expect(firstLoad.config.name).toBe('LogBook');
    expect(storage.getItem(STORAGE_KEY)).toBeNull();

    const edited = { ...SAMPLE_CONFIG, name: 'LogBook Lokal' };
    writeStoredConfig(edited, storage);

    const secondLoad = await loadWorkspaceConfig(storage, mockFetch);
    expect(secondLoad.source).toBe('local');
    expect(secondLoad.config.name).toBe('LogBook Lokal');
  });

  it('imports config JSON with BOM stripping, exports formatted JSON, and resets to seed', async () => {
    const storage = makeMemoryStorage();
    const mockFetch = (async () =>
      new Response(JSON.stringify(SAMPLE_CONFIG), { status: 200 })) as typeof fetch;

    const imported = importConfigText(`\uFEFF${exportConfigText({ ...SAMPLE_CONFIG, name: 'Impor Tim' })}`, storage);
    expect(imported.name).toBe('Impor Tim');
    expect(storage.getItem(STORAGE_KEY)).toContain('Impor Tim');

    expect(() => importConfigText('{broken json', storage)).toThrow(/JSON yang tidak valid/i);

    const reset = await resetToSeedConfig(storage, mockFetch);
    expect(reset.name).toBe('LogBook');
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });
});
