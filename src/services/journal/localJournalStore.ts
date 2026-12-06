import type { KeyValueStore } from '@/services/storage/keyValueStore';

import type { JournalEntry, JournalStore, ReflectionProgress } from './types';

const ENTRIES_KEY = 'mindbridge.journal.v1';
const DRAFT_KEY = 'mindbridge.journal.draft.v1';
const REFLECTION_KEY = 'mindbridge.reflection.v1';

const newestFirst = (a: JournalEntry, b: JournalEntry) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0);

/**
 * Journal entries kept on the device as one JSON list. A year of daily
 * entries is a few hundred KB, fine for AsyncStorage.
 *
 * TODO before launch (PRD v1.2 "private encrypted storage"): move to an
 * encrypted store. Only this file and keyValueStore.ts change.
 */
export function createLocalJournalStore(kv: KeyValueStore): JournalStore {
  const read = async () => (await kv.get<JournalEntry[]>(ENTRIES_KEY)) ?? [];
  return {
    async list() {
      return (await read()).sort(newestFirst);
    },
    async save(entry) {
      const all = await read();
      const i = all.findIndex((e) => e.id === entry.id);
      if (i >= 0) all[i] = entry;
      else all.push(entry);
      await kv.set(ENTRIES_KEY, all);
    },
    async remove(id) {
      await kv.set(
        ENTRIES_KEY,
        (await read()).filter((e) => e.id !== id),
      );
    },
    getDraft: () => kv.get<JournalEntry>(DRAFT_KEY),
    async saveDraft(entry) {
      if (entry) await kv.set(DRAFT_KEY, entry);
      else await kv.remove(DRAFT_KEY);
    },
    getReflectionProgress: () => kv.get<ReflectionProgress>(REFLECTION_KEY),
    saveReflectionProgress: (progress) => kv.set(REFLECTION_KEY, progress),
    async clear() {
      await kv.remove(ENTRIES_KEY);
      await kv.remove(DRAFT_KEY);
      await kv.remove(REFLECTION_KEY);
    },
  };
}
