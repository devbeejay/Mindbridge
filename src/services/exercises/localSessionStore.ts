import type { KeyValueStore } from '@/services/storage/keyValueStore';

import type { ExercisePrefs, ExerciseSession, ExerciseSessionStore } from './types';

const SESSIONS = 'exercises.sessions.v1';
const PREFS = 'exercises.prefs.v1';
/** Enough for streaks and insights; older runs drop off. */
const KEEP = 500;

export const defaultExercisePrefs: ExercisePrefs = { haptics: true, voice: false };

/** Sessions and player settings on the device (offline first, synced later). */
export function createLocalSessionStore(kv: KeyValueStore): ExerciseSessionStore {
  const read = async () => (await kv.get<ExerciseSession[]>(SESSIONS)) ?? [];
  return {
    list: read,
    async add(session) {
      const all = await read();
      await kv.set(SESSIONS, [session, ...all.filter((s) => s.id !== session.id)].slice(0, KEEP));
    },
    async update(id, patch) {
      const all = await read();
      await kv.set(
        SESSIONS,
        all.map((s) => (s.id === id ? { ...s, ...patch, sync: 'pending' as const } : s)),
      );
    },
    async getPrefs() {
      return { ...defaultExercisePrefs, ...((await kv.get<Partial<ExercisePrefs>>(PREFS)) ?? {}) };
    },
    async setPrefs(prefs) {
      await kv.set(PREFS, prefs);
    },
  };
}
