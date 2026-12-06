import type { JournalEntry, JournalStore } from './types';

/**
 * Preview builds only (EXPO_PUBLIC_PREVIEW_SKIP_ONBOARDING=1): lets the web
 * preview show every Figma state. Open /journal?demo=<mode>.
 *   sample   fills the journal with example entries (replaces what is there)
 *   empty    clears the journal
 *   loading  the next read never finishes
 *   error    the next read fails
 *   savefail the next save fails (once)
 */
export type JournalDemo = 'sample' | 'empty' | 'loading' | 'error' | 'savefail';

export const isPreviewBuild = process.env.EXPO_PUBLIC_PREVIEW_SKIP_ONBOARDING === '1';

let failNextList = false;
let hangNextList = false;
let failNextSave = false;
let seed: JournalEntry[] | null = null;

export function setJournalDemo(mode: JournalDemo) {
  failNextList = mode === 'error';
  hangNextList = mode === 'loading';
  failNextSave = mode === 'savefail';
  if (mode === 'sample') seed = sampleEntries();
  if (mode === 'empty') seed = [];
}

function at(daysAgo: number, h: number, m: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

/** Example entries from the Figma Journal list, spread over the last week. */
function sampleEntries(): JournalEntry[] {
  const e = (id: string, daysAgo: number, h: number, m: number, body: string, tags: JournalEntry['tags']): JournalEntry => {
    const t = at(daysAgo, h, m);
    return { id, createdAt: t, updatedAt: t, body, tags, sync: 'pending' };
  };
  return [
    e('demo1', 0, 20, 15, 'Small win: finished my reading list\nGot through two chapters before the power went off. Felt proud I kept going.', ['work']),
    e('demo2', 1, 21, 40, 'Dreading Thursday’s presentation\nMy chest gets tight when I think about it. Breathing helped for a while.', ['work', 'sleep']),
    e('demo3', 3, 7, 5, 'Slept badly again\nWoke up three times. Phone was the last thing I touched before bed.', ['sleep']),
    e('demo4', 4, 18, 30, 'Walked to the market instead of taking a keke\nThe air helped. I felt lighter afterwards.', ['family']),
    e('demo5', 5, 22, 10, 'Deadline moved up again\nTired and short with everyone at home tonight.', ['work', 'family']),
  ];
}

export function createDemoJournalStore(inner: JournalStore): JournalStore {
  return {
    ...inner,
    async list() {
      if (seed) {
        const s = seed;
        seed = null;
        await inner.clear();
        for (const entry of s) await inner.save(entry);
      }
      if (hangNextList) {
        hangNextList = false;
        return new Promise<JournalEntry[]>(() => {});
      }
      if (failNextList) {
        failNextList = false;
        throw new Error('Demo: could not read the journal');
      }
      return inner.list();
    },
    async save(entry) {
      if (failNextSave) {
        failNextSave = false;
        throw new Error('Demo: could not save');
      }
      return inner.save(entry);
    },
  };
}
