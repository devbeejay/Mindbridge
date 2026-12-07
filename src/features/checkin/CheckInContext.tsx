import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  checkInStore,
  defaultReminderPrefs,
  type CheckIn,
  type CheckInDetail,
  type CheckInStore,
  type MoodId,
  type ReminderPrefs,
} from '@/services/checkins';
import { onLocalDataChanged } from '@/services/storage/localData';

import { dayKey, streakLength } from './dates';

type CheckInContextValue = {
  /** False until saved check-ins have been read from the device. */
  ready: boolean;
  checkIns: CheckIn[];
  today: CheckIn | null;
  streak: number;
  reminderPrefs: ReminderPrefs;
  /** Save today's mood. A second tap the same day changes it. */
  saveMood(mood: MoodId): Promise<CheckIn>;
  saveDetail(detail: CheckInDetail): Promise<CheckIn | null>;
  saveReminderPrefs(prefs: ReminderPrefs): Promise<void>;
  /** Home shows the mood faces again so today's mood can be changed. */
  changingMood: boolean;
  setChangingMood(v: boolean): void;
};

const CheckInContext = createContext<CheckInContextValue | null>(null);

function newId() {
  return `ci_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function CheckInProvider({ children, store = checkInStore }: { children: ReactNode; store?: CheckInStore }) {
  const [ready, setReady] = useState(false);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [reminderPrefs, setReminderPrefs] = useState<ReminderPrefs>(defaultReminderPrefs);
  const [changingMood, setChangingMood] = useState(false);
  const [todayKey, setTodayKey] = useState(dayKey);

  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all([store.list(), store.getReminderPrefs()])
        .then(([list, prefs]) => {
          if (!alive) return;
          setCheckIns(list);
          setReminderPrefs(prefs);
        })
        .finally(() => alive && setReady(true));
    load();
    // Read again after sign-out, deletion or restore changes what is on the phone.
    const unsubscribe = onLocalDataChanged(() => {
      load().catch(() => {});
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [store]);

  // Roll over to a new day if the app stays open past midnight.
  useEffect(() => {
    const t = setInterval(() => setTodayKey(dayKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  const today = useMemo(() => checkIns.find((c) => c.day === todayKey) ?? null, [checkIns, todayKey]);

  const put = useCallback(
    async (next: CheckIn) => {
      setCheckIns((list) => [next, ...list.filter((c) => c.id !== next.id)].sort((a, b) => (a.day < b.day ? 1 : -1)));
      await store.save(next);
      return next;
    },
    [store],
  );

  const saveMood = useCallback(
    (mood: MoodId) => {
      const now = new Date().toISOString();
      const next: CheckIn = today
        ? { ...today, mood, updatedAt: now, sync: 'pending' }
        : { id: newId(), day: dayKey(), mood, createdAt: now, updatedAt: now, sync: 'pending' };
      return put(next);
    },
    [today, put],
  );

  const saveDetail = useCallback(
    async (detail: CheckInDetail) => {
      if (!today) return null;
      return put({ ...today, detail, updatedAt: new Date().toISOString(), sync: 'pending' });
    },
    [today, put],
  );

  const saveReminderPrefs = useCallback(
    async (prefs: ReminderPrefs) => {
      setReminderPrefs(prefs);
      await store.saveReminderPrefs(prefs);
    },
    [store],
  );

  const value = useMemo<CheckInContextValue>(
    () => ({
      ready,
      checkIns,
      today,
      streak: streakLength(checkIns.map((c) => c.day), todayKey),
      reminderPrefs,
      saveMood,
      saveDetail,
      saveReminderPrefs,
      changingMood,
      setChangingMood,
    }),
    [ready, checkIns, today, todayKey, reminderPrefs, saveMood, saveDetail, saveReminderPrefs, changingMood],
  );

  return <CheckInContext.Provider value={value}>{children}</CheckInContext.Provider>;
}

export function useCheckIns() {
  const ctx = useContext(CheckInContext);
  if (!ctx) throw new Error('useCheckIns must be used inside CheckInProvider');
  return ctx;
}
