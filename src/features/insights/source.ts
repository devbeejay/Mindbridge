import { checkInStore, type CheckIn, type MoodId } from '@/services/checkins';
import { dayKey } from '@/features/checkin/dates';
import { addDays } from '@/features/journal/format';
import { exerciseSessionStore } from '@/services/exercises';
import { isPreviewBuild, journalStore, type JournalEntry } from '@/services/journal';

export type InsightsData = {
  checkIns: CheckIn[];
  entries: JournalEntry[];
  /**
   * Days with a finished breathing or grounding session (local day of
   * endedAt). null hides the Breathing tile rather than showing 0.
   */
  exerciseDays: string[] | null;
};

/** Where Insights reads from. Everything is on the device. */
export interface InsightsSource {
  load(): Promise<InsightsData>;
}

export const localInsightsSource: InsightsSource = {
  async load() {
    const [checkIns, entries, sessions] = await Promise.all([
      checkInStore.list(),
      journalStore.list(),
      exerciseSessionStore.list().catch(() => null),
    ]);
    const exerciseDays = sessions
      ? [...new Set(sessions.filter((s) => s.completed).map((s) => dayKey(new Date(s.endedAt))))]
      : null;
    return { checkIns, entries, exerciseDays };
  },
};

/* -------------------------------------------------------------------------- */
/* Preview builds only                                                        */
/* -------------------------------------------------------------------------- */

/**
 * /insights?demo=<mode> in preview builds shows each state without real data:
 *   firstweek  4 check-ins (Figma "Insights · first week")
 *   sample     about 3 months of example check-ins and entries
 *   loading    the read never finishes
 *   error      the read fails
 *   live       back to the real data on this device
 */
export type InsightsDemo = 'firstweek' | 'sample' | 'loading' | 'error' | 'live';

let demo: InsightsDemo = 'live';
export function setInsightsDemo(mode: InsightsDemo) {
  demo = mode;
}

function ci(day: string, mood: MoodId): CheckIn {
  const at = `${day}T20:00:00.000Z`;
  return { id: `demo_${day}`, day, mood, createdAt: at, updatedAt: at, sync: 'synced' };
}

/** Same every time: a slow climb with brighter Saturdays and a few missed days. */
function sampleData(today = dayKey()): InsightsData {
  const checkIns: CheckIn[] = [];
  const order: MoodId[] = ['rough', 'low', 'okay', 'good', 'great'];
  for (let i = 95; i >= 0; i--) {
    const day = addDays(today, -i);
    // Miss two days now and then, and the 6th and 7th days back (as in Figma's streak card).
    if (i === 5 || i === 6 || i % 11 === 3 || i % 17 === 8) continue;
    const wd = new Date(`${day}T12:00:00`).getDay();
    const base = 1.6 + ((95 - i) / 95) * 1.6 + (wd === 6 ? 1.2 : 0) + (((i * 7) % 5) - 2) * 0.35;
    checkIns.unshift(ci(day, order[Math.min(4, Math.max(0, Math.round(base)))]));
  }
  checkIns.sort((a, b) => (a.day < b.day ? 1 : -1));
  const entries: JournalEntry[] = [0, 1, 3, 4, 5, 9, 12, 16, 20, 25, 33, 41, 58].map((d) => {
    const at = `${addDays(today, -d)}T21:00:00.000Z`;
    return { id: `demo_e${d}`, createdAt: at, updatedAt: at, body: 'Example entry', tags: [], sync: 'synced' };
  });
  const exerciseDays = [0, 2, 3, 6, 8, 10, 13, 15, 22, 27, 30, 44, 61].map((d) => addDays(today, -d));
  return { checkIns, entries, exerciseDays };
}

function firstWeekData(today = dayKey()): InsightsData {
  const moods: MoodId[] = ['okay', 'good', 'low', 'good'];
  return { checkIns: moods.map((m, i) => ci(addDays(today, -i - 1), m)), entries: [], exerciseDays: [] };
}

const demoSource: InsightsSource = {
  load() {
    switch (demo) {
      case 'loading':
        return new Promise(() => {});
      case 'error':
        return Promise.reject(new Error('demo error'));
      case 'sample':
        return Promise.resolve(sampleData());
      case 'firstweek':
        return Promise.resolve(firstWeekData());
      default:
        return localInsightsSource.load();
    }
  },
};

/** Swap point for where Insights reads its data. */
export const insightsSource: InsightsSource = isPreviewBuild ? demoSource : localInsightsSource;
