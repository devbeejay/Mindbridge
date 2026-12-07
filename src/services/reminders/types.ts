/** When a planned reminder fires. Times are the phone's local time. */
export type ReminderTrigger =
  | { kind: 'daily'; hour: number; minute: number }
  /** weekday: 1 = Sunday ... 7 = Saturday (the expo-notifications convention). */
  | { kind: 'weekly'; weekday: number; hour: number; minute: number }
  /** One-off, ISO date-time. */
  | { kind: 'once'; at: string };

export type ReminderKind = 'daily' | 'streakNudge' | 'weeklyReflection';

/** One local notification the app wants on the phone. */
export type PlannedReminder = {
  /** Stable id, so rescheduling replaces rather than duplicates. Always starts with "mindbridge.". */
  id: string;
  kind: ReminderKind;
  title: string;
  body: string;
  trigger: ReminderTrigger;
  /** Deep link opened when the reminder is tapped. */
  url: string;
  /** Set when quiet hours moved this reminder from the time that was picked. */
  movedFrom?: string;
};

/**
 * Puts reminders on the phone (local notifications, so they arrive offline).
 * The app only talks to this interface; see services/notifications/scheduler.
 */
export interface ReminderScheduler {
  /** Replace every MindBridge reminder on the phone with this plan. */
  apply(plan: PlannedReminder[]): Promise<void>;
  /** Remove every MindBridge reminder (reminders off, sign out, account deletion). */
  cancelAll(): Promise<void>;
  /** Ids of the reminders currently scheduled. */
  scheduledIds(): Promise<string[]>;
}
