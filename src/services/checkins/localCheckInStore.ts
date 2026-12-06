import type { KeyValueStore } from '@/services/storage/keyValueStore';

import type { CheckIn, CheckInStore, ReminderPrefs } from './types';

const CHECKINS_KEY = 'mindbridge.checkins.v1';
const REMINDERS_KEY = 'mindbridge.reminders.v1';

export const defaultReminderPrefs: ReminderPrefs = {
  promptedAt: null,
  dailyReminder: true,
  reminderTime: '20:00',
  streakNudge: true,
  weeklyReflection: false,
  quietHours: { enabled: true, start: '22:00', end: '07:00' },
};

/** Check-ins kept on the device as one JSON list (a year is about 365 small records). */
export function createLocalCheckInStore(kv: KeyValueStore): CheckInStore {
  const read = async () => (await kv.get<CheckIn[]>(CHECKINS_KEY)) ?? [];
  return {
    async list() {
      return (await read()).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
    },
    async save(checkIn) {
      const all = await read();
      const i = all.findIndex((c) => c.id === checkIn.id);
      if (i >= 0) all[i] = checkIn;
      else all.push(checkIn);
      await kv.set(CHECKINS_KEY, all);
    },
    async getReminderPrefs() {
      return { ...defaultReminderPrefs, ...(await kv.get<Partial<ReminderPrefs>>(REMINDERS_KEY)) };
    },
    async saveReminderPrefs(prefs) {
      await kv.set(REMINDERS_KEY, prefs);
    },
    async clear() {
      await kv.remove(CHECKINS_KEY);
      await kv.remove(REMINDERS_KEY);
    },
  };
}
