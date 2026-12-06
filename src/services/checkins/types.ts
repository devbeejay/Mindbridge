/** Mood scale from Figma Flow 2 (Home · one-tap check-in), best to worst. */
export type MoodId = 'great' | 'good' | 'okay' | 'low' | 'rough';

export type Energy = 'low' | 'medium' | 'high';
export type Sleep = 'under5' | '5to6' | '7to8' | '9plus';
export type Workload = 'light' | 'okay' | 'heavy';
export type Topic = 'work' | 'sleep' | 'people';

/** Optional answers from Check-in 2 · Add detail. Every field can be left out. */
export type CheckInDetail = {
  energy?: Energy;
  sleep?: Sleep;
  workload?: Workload;
  note?: string;
  topics?: Topic[];
};

/**
 * One check-in per local calendar day. Changing the mood later the same day
 * updates this record rather than adding a second one.
 */
export type CheckIn = {
  id: string;
  /** Local date, YYYY-MM-DD. */
  day: string;
  mood: MoodId;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  detail?: CheckInDetail;
  /**
   * Offline-first (PRD v1.2): everything is saved on the device first.
   * "pending" records are sent when sync arrives (Flow 6).
   */
  sync: 'pending' | 'synced';
};

/** Hours when no reminder is sent (Flow 6 Reminder settings). 24h "HH:MM", may cross midnight. */
export type QuietHours = {
  enabled: boolean;
  start: string;
  end: string;
};

/** Reminder choices from the Notification permission screen and Reminder settings (Flow 6). */
export type ReminderPrefs = {
  /** When the permission screen was shown, so it is only offered once. */
  promptedAt: string | null;
  dailyReminder: boolean;
  /** 24h "HH:MM". */
  reminderTime: string;
  streakNudge: boolean;
  /** "Sunday evening, when it is ready" (Flow 6). */
  weeklyReflection: boolean;
  quietHours: QuietHours;
};

/** Where check-ins live. The app only talks to this interface. */
export interface CheckInStore {
  /** All check-ins, newest day first. */
  list(): Promise<CheckIn[]>;
  /** Insert or replace by id. */
  save(checkIn: CheckIn): Promise<void>;
  getReminderPrefs(): Promise<ReminderPrefs>;
  saveReminderPrefs(prefs: ReminderPrefs): Promise<void>;
  /** Removes every check-in and preference (account deletion, Flow 8). */
  clear(): Promise<void>;
}
