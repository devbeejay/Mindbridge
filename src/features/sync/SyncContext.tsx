import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { syncService as defaultService, type SyncService, type SyncState } from '@/services/sync';
import { onLocalDataChanged } from '@/services/storage/localData';

const SyncContext = createContext<SyncService | null>(null);

/** Starts the sync queue and makes it available to screens. Sync tries again when the app comes back to the front. */
export function SyncProvider({ children, service = defaultService }: { children: ReactNode; service?: SyncService }) {
  useEffect(() => {
    void service.start();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void service.syncNow();
    });
    // Flow 8 wipes and restores saved data: read the queue again.
    const offData = onLocalDataChanged(() => void service.start());
    return () => {
      sub.remove();
      offData();
      service.stop();
    };
  }, [service]);
  return <SyncContext.Provider value={service}>{children}</SyncContext.Provider>;
}

export function useSyncService() {
  const s = useContext(SyncContext);
  if (!s) throw new Error('useSyncService must be used inside SyncProvider');
  return s;
}

/** Current sync state: connection, queue, last synced. Re-renders on every change. */
export function useSync(): SyncState & { service: SyncService } {
  const service = useSyncService();
  const state = useSyncExternalStore(service.subscribe, service.getState, service.getState);
  return useMemo(() => ({ ...state, service }), [state, service]);
}

/** True when the connection is down. Screens use it for offline copy. */
export function useIsOffline() {
  return !useSync().connectivity.online;
}

/** Low-data mode (Data and sync): lighter screens and no autoplay. */
export function useDataSaver() {
  return useSync().settings.lowData;
}

/** Re-render every minute, for "12 min ago" labels. */
export function useMinuteTick() {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);
}
