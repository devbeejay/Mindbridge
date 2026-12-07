import type { KeyValueStore } from '@/services/storage/keyValueStore';

import { batchSize, canAutoSync, retryDelayMs } from './policy';
import type {
  Connectivity,
  ConnectivityMonitor,
  SyncedRecord,
  SyncItem,
  SyncRemote,
  SyncService,
  SyncSettings,
  SyncState,
} from './types';

const STORAGE_KEY = 'mindbridge.sync.v1';
const RECENT_LIMIT = 20;

export const defaultSyncSettings: SyncSettings = { wifiOnly: false, lowData: false };

type Persisted = {
  pending: SyncItem[];
  recent: SyncedRecord[];
  /** Last version queued per key, so the same change is never queued twice. */
  known: Record<string, string>;
  lastSyncedAt: string | null;
  settings: SyncSettings;
};

export type SyncServiceOptions = {
  store: KeyValueStore;
  remote: SyncRemote;
  connectivity: ConnectivityMonitor;
  /** Wait after a change before syncing, so a burst of edits goes in one request. */
  debounceMs?: number;
  now?: () => Date;
};

export function createSyncService({
  store,
  remote,
  connectivity,
  debounceMs = 800,
  now = () => new Date(),
}: SyncServiceOptions): SyncService {
  let data: Persisted = { pending: [], recent: [], known: {}, lastSyncedAt: null, settings: defaultSyncSettings };
  let conn: Connectivity = { online: true, type: 'unknown' };
  let ready = false;
  let running: Promise<void> | null = null;
  let inFlight: string[] = [];
  let progress: SyncState['progress'] = null;
  let failed = false;
  let failures = 0;
  let backOnline = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let unsubscribe: (() => void) | null = null;
  const listeners = new Set<(s: SyncState) => void>();
  let state = snapshot();

  function status(): SyncState['status'] {
    if (running) return 'syncing';
    if (!conn.online) return 'offline';
    if (data.pending.length && !canAutoSync(conn, data.settings)) return 'waitingForWifi';
    if (failed && data.pending.length) return 'error';
    return 'idle';
  }

  function snapshot(): SyncState {
    return {
      ready,
      status: status(),
      connectivity: conn,
      pending: data.pending,
      inFlight,
      recent: data.recent,
      lastSyncedAt: data.lastSyncedAt,
      progress,
      backOnline,
      settings: data.settings,
    };
  }

  function emit() {
    state = snapshot();
    listeners.forEach((l) => l(state));
  }

  const persist = () => store.set(STORAGE_KEY, data);

  function schedule(delay: number) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void run(false);
    }, delay);
  }

  function onConnectivity(next: Connectivity) {
    const wasOffline = !conn.online;
    conn = next;
    if (wasOffline && next.online) {
      backOnline = true;
      failures = 0;
      if (data.pending.length) schedule(0);
    }
    emit();
  }

  async function sendAll() {
    const total = data.pending.length;
    progress = { done: 0, total };
    emit();
    while (data.pending.length) {
      if (!conn.online) break;
      const batch = data.pending.slice(0, batchSize(data.settings));
      inFlight = batch.map((i) => i.key);
      emit();
      try {
        const { accepted } = await remote.push(batch);
        const ok = new Set(accepted);
        const syncedAt = now().toISOString();
        const done = batch.filter((i) => ok.has(i.key));
        // Only drop an item if it was not changed again while being sent.
        data.pending = data.pending.filter((p) => !done.some((d) => d.key === p.key && d.version === p.version));
        const records: SyncedRecord[] = done.map(({ key, kind, entityId, version, changedAt }) => ({
          key,
          kind,
          entityId,
          version,
          changedAt,
          syncedAt,
        }));
        data.recent = [...records, ...data.recent.filter((r) => !ok.has(r.key))].slice(0, RECENT_LIMIT);
        if (done.length) data.lastSyncedAt = syncedAt;
        progress = { done: Math.min(total, progress.done + done.length), total };
        if (done.length < batch.length) throw new Error('Some items were not accepted');
        failed = false;
        failures = 0;
      } catch {
        failed = true;
        failures += 1;
        data.pending = data.pending.map((p) => (inFlight.includes(p.key) ? { ...p, attempts: p.attempts + 1 } : p));
        schedule(retryDelayMs(failures));
        break;
      } finally {
        inFlight = [];
        await persist();
        emit();
      }
    }
  }

  function run(force: boolean): Promise<void> {
    if (running) return running;
    if (!ready || !data.pending.length || !conn.online) {
      emit();
      return Promise.resolve();
    }
    if (!force && !canAutoSync(conn, data.settings)) {
      emit();
      return Promise.resolve();
    }
    running = sendAll().finally(() => {
      running = null;
      progress = null;
      emit();
    });
    emit();
    return running;
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async start() {
      const saved = await store.get<Partial<Persisted>>(STORAGE_KEY);
      // Nothing saved (first run, or after a data wipe): start from empty.
      data = saved
        ? { ...data, ...saved, settings: { ...defaultSyncSettings, ...saved.settings } }
        : { pending: [], recent: [], known: {}, lastSyncedAt: null, settings: defaultSyncSettings };
      conn = await connectivity.current();
      unsubscribe?.();
      unsubscribe = connectivity.subscribe(onConnectivity);
      ready = true;
      emit();
      if (data.pending.length) schedule(0);
    },
    stop() {
      unsubscribe?.();
      unsubscribe = null;
      if (timer) clearTimeout(timer);
      timer = null;
    },
    async enqueue({ kind, entityId, version, changedAt }) {
      const key = `${kind}:${entityId}`;
      if (data.known[key] === version) return;
      data.known = { ...data.known, [key]: version };
      const item: SyncItem = { key, kind, entityId, version, changedAt, enqueuedAt: now().toISOString(), attempts: 0 };
      const i = data.pending.findIndex((p) => p.key === key);
      data.pending = i >= 0 ? data.pending.map((p, j) => (j === i ? item : p)) : [...data.pending, item];
      await persist();
      emit();
      if (!failed) schedule(debounceMs);
    },
    syncNow(opts) {
      if (timer) clearTimeout(timer);
      timer = null;
      return run(!!opts?.force);
    },
    async updateSettings(patch) {
      data.settings = { ...data.settings, ...patch };
      await persist();
      emit();
      if (data.pending.length) schedule(0);
    },
    async clear() {
      data = { pending: [], recent: [], known: {}, lastSyncedAt: null, settings: data.settings };
      failed = false;
      await store.remove(STORAGE_KEY);
      emit();
    },
  };
}
