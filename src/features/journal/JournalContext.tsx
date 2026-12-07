import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { dayKey } from '@/features/checkin/dates';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { journalStore, type JournalEntry, type JournalStore, type JournalTag, type ReflectionProgress } from '@/services/journal';
import { reflectionGenerator, type ReflectionGenerator, type WeeklyReflection } from '@/services/reflection';
import { riskDetector, type RiskDetector } from '@/services/safety';
import { onLocalDataChanged } from '@/services/storage/localData';

import { addDays } from './format';

export type JournalStatus = 'loading' | 'ready' | 'error';

export type EntryInput = { id?: string; body: string; tags: JournalTag[]; promptId?: string };

export type SaveResult = {
  entry: JournalEntry;
  /** Show the gentle safety check-in. Nothing has been sent to anyone. */
  showSafetyCheckIn: boolean;
};

type JournalContextValue = {
  status: JournalStatus;
  entries: JournalEntry[];
  reload(): void;
  /** Saves on the device. Rejects if it couldn't; the text is kept as a draft and retried. */
  saveEntry(input: EntryInput): Promise<SaveResult>;
  /** Entries whose save failed, still kept as drafts. */
  unsaved: JournalEntry | null;
  retryUnsaved(): Promise<SaveResult | null>;
  /** The entry being written when the app last closed, if any. */
  draft: JournalEntry | null;
  saveDraft(input: EntryInput | null): void;
  reflection: WeeklyReflection | null;
  reflectionDone: string[];
  toggleSuggestion(id: string): void;
};

const JournalContext = createContext<JournalContextValue | null>(null);

const RETRY_MS = 30_000;

export function newEntryId() {
  return `je_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function JournalProvider({
  children,
  store = journalStore,
  detector = riskDetector,
  generator = reflectionGenerator,
}: {
  children: ReactNode;
  store?: JournalStore;
  detector?: RiskDetector;
  generator?: ReflectionGenerator;
}) {
  const { checkIns } = useCheckIns();
  const [status, setStatus] = useState<JournalStatus>('loading');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [draft, setDraft] = useState<JournalEntry | null>(null);
  const [unsaved, setUnsaved] = useState<JournalEntry | null>(null);
  const [reflection, setReflection] = useState<WeeklyReflection | null>(null);
  const [progress, setProgress] = useState<ReflectionProgress | null>(null);
  const loadId = useRef(0);

  // Reads the journal. State is only set when the read settles.
  const load = useCallback(() => {
    const id = ++loadId.current;
    store
      .list()
      .then((list) => {
        if (id !== loadId.current) return;
        setEntries(list);
        setStatus('ready');
      })
      .catch(() => id === loadId.current && setStatus('error'));
  }, [store]);

  const reload = useCallback(() => {
    setStatus('loading');
    load();
  }, [load]);

  useEffect(() => {
    const readAll = () => {
      load();
      store.getDraft().then(setDraft, () => {});
      store.getReflectionProgress().then(setProgress, () => {});
    };
    readAll();
    // Read again after sign-out, deletion or restore changes what is on the phone.
    return onLocalDataChanged(() => {
      setUnsaved(null);
      readAll();
    });
  }, [store, load]);

  const build = useCallback(
    (input: EntryInput): JournalEntry => {
      const now = new Date().toISOString();
      const existing = input.id ? entries.find((e) => e.id === input.id) : undefined;
      return {
        id: input.id ?? newEntryId(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        body: input.body.trim(),
        tags: input.tags,
        promptId: input.promptId,
        safetyPromptedAt: existing?.safetyPromptedAt,
        sync: 'pending',
      };
    },
    [entries],
  );

  const persist = useCallback(
    async (entry: JournalEntry): Promise<SaveResult> => {
      // The local check only decides whether to show the in-app check-in.
      const concern = detector.check(entry.body).level === 'concern' && !entry.safetyPromptedAt;
      const next = concern ? { ...entry, safetyPromptedAt: new Date().toISOString() } : entry;
      // Keep the words somewhere first, so a failed save loses nothing.
      await store.saveDraft(next).catch(() => {});
      try {
        await store.save(next);
      } catch (err) {
        setUnsaved(next);
        throw err;
      }
      setUnsaved(null);
      setDraft(null);
      await store.saveDraft(null).catch(() => {});
      setEntries((list) => [next, ...list.filter((e) => e.id !== next.id)].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
      return { entry: next, showSafetyCheckIn: concern };
    },
    [store, detector],
  );

  const saveEntry = useCallback((input: EntryInput) => persist(build(input)), [persist, build]);

  const retryUnsaved = useCallback(async () => (unsaved ? persist(unsaved) : null), [unsaved, persist]);

  // "We'll retry": keep trying in the background while an entry is unsaved.
  useEffect(() => {
    if (!unsaved) return;
    const t = setInterval(() => {
      persist(unsaved).catch(() => {});
    }, RETRY_MS);
    return () => clearInterval(t);
  }, [unsaved, persist]);

  const saveDraft = useCallback(
    (input: EntryInput | null) => {
      const next = input && input.body.trim() ? build(input) : null;
      setDraft(next);
      store.saveDraft(next).catch(() => {});
    },
    [store, build],
  );

  // Weekly reflection over the last 7 days, today included.
  const to = dayKey();
  const from = addDays(to, -6);
  useEffect(() => {
    let alive = true;
    const inRange = (d: string) => d >= from && d <= to;
    generator
      .generate({
        entries: entries.filter((e) => inRange(dayKey(new Date(e.createdAt)))),
        checkIns: checkIns.filter((c) => inRange(c.day)),
        from,
        to,
      })
      .then((r) => alive && setReflection(r), () => alive && setReflection(null));
    return () => {
      alive = false;
    };
  }, [entries, checkIns, generator, from, to]);

  const reflectionDone = useMemo(() => (progress && progress.weekStart === from ? progress.done : []), [progress, from]);

  const toggleSuggestion = useCallback(
    (id: string) => {
      const done = reflectionDone.includes(id) ? reflectionDone.filter((x) => x !== id) : [...reflectionDone, id];
      const next = { weekStart: from, done };
      setProgress(next);
      store.saveReflectionProgress(next).catch(() => {});
    },
    [reflectionDone, from, store],
  );

  const value = useMemo<JournalContextValue>(
    () => ({
      status,
      entries,
      reload,
      saveEntry,
      unsaved,
      retryUnsaved,
      draft,
      saveDraft,
      reflection,
      reflectionDone,
      toggleSuggestion,
    }),
    [status, entries, reload, saveEntry, unsaved, retryUnsaved, draft, saveDraft, reflection, reflectionDone, toggleSuggestion],
  );

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error('useJournal must be used inside JournalProvider');
  return ctx;
}
