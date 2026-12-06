import { deviceStore } from '@/services/storage/keyValueStore';

import { createDemoJournalStore, isPreviewBuild } from './demoJournalStore';
import { createLocalJournalStore } from './localJournalStore';

export * from './types';
export { createLocalJournalStore } from './localJournalStore';
export { createDemoJournalStore, isPreviewBuild, setJournalDemo, type JournalDemo } from './demoJournalStore';

/**
 * Swap point: the app's journal store. Saved on the device only for now.
 * Preview builds wrap it so the preview can show loading, error and
 * save-failed states on demand.
 */
const local = createLocalJournalStore(deviceStore);
export const journalStore = isPreviewBuild ? createDemoJournalStore(local) : local;
