import type { PlannedReminder, ReminderScheduler } from '@/services/reminders';

/**
 * Web builds are design previews only, with no phone to notify. This keeps
 * the plan in memory so the settings screens can show what would be scheduled.
 */
let scheduled: PlannedReminder[] = [];

export const reminderScheduler: ReminderScheduler = {
  async apply(plan) {
    scheduled = plan;
  },
  async cancelAll() {
    scheduled = [];
  },
  async scheduledIds() {
    return scheduled.map((r) => r.id);
  },
};

/** No notifications on web previews. */
export function onReminderTap(_open: (url: string) => void) {
  return () => {};
}

/** Device test tools are hidden on web. */
export async function scheduleTestReminder(_seconds: number) {}

export type ScheduledSummary = { id: string; title: string; when: string };

export async function listScheduled(): Promise<ScheduledSummary[]> {
  return scheduled.map((r) => ({ id: r.id, title: r.title, when: JSON.stringify(r.trigger) }));
}
