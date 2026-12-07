import { deviceStore } from '@/services/storage/keyValueStore';

import { connectivityMonitor } from './connectivity';
import { createMockRemote } from './mockRemote';
import { createSyncService } from './syncService';

export * from './types';
export { canAutoSync, retryDelayMs, batchSize } from './policy';
export { createSyncService, defaultSyncSettings } from './syncService';
export { createMockRemote, type MockRemote } from './mockRemote';
export { connectivityMonitor, setPreviewConnectivity } from './connectivity';

/**
 * Swap point: there is no backend yet, so changes go to an in-memory mock
 * server. Replace createMockRemote() with an HTTP SyncRemote when the API exists.
 */
export const syncRemote = createMockRemote({ latencyMs: 1200 });

export const syncService = createSyncService({ store: deviceStore, remote: syncRemote, connectivity: connectivityMonitor });
