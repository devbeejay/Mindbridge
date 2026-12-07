import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { REMINDER_ID_PREFIX, type PlannedReminder, type ReminderScheduler } from '@/services/reminders';

const CHANNEL_ID = 'reminders';
/** Test reminders from the device test tools. Kept apart so re-planning never cancels them. */
const TEST_ID_PREFIX = 'mbtest.';

let setUp: Promise<void> | null = null;

/** Android channel and foreground behaviour. Calm: no sound, no badge (Figma "No red badges"). */
function ensureSetUp() {
  setUp ??= (async () => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Reminders',
        description: 'Daily check-in, streak nudge and weekly reflection',
        importance: AndroidImportance.DEFAULT,
        showBadge: false,
      });
    }
  })();
  return setUp;
}

function toTrigger(r: PlannedReminder): Notifications.SchedulableNotificationTriggerInput {
  const t = r.trigger;
  switch (t.kind) {
    case 'daily':
      return { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.hour, minute: t.minute, channelId: CHANNEL_ID };
    case 'weekly':
      return {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: t.weekday,
        hour: t.hour,
        minute: t.minute,
        channelId: CHANNEL_ID,
      };
    case 'once':
      return { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(t.at), channelId: CHANNEL_ID };
  }
}

async function ours() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.map((n) => n.identifier).filter((id) => id.startsWith(REMINDER_ID_PREFIX));
}

/** Local notifications through expo-notifications. Scheduled on the phone, so they arrive offline. */
export const reminderScheduler: ReminderScheduler = {
  async apply(plan) {
    await ensureSetUp();
    const wanted = new Set(plan.map((r) => r.id));
    // Drop anything not in the plan (old streak nudges, reminders turned off).
    await Promise.all((await ours()).filter((id) => !wanted.has(id)).map((id) => Notifications.cancelScheduledNotificationAsync(id)));
    // Scheduling with an existing identifier replaces it.
    for (const r of plan) {
      await Notifications.scheduleNotificationAsync({
        identifier: r.id,
        content: { title: r.title, body: r.body, data: { url: r.url }, sound: false },
        trigger: toTrigger(r),
      });
    }
  },
  async cancelAll() {
    await Promise.all((await ours()).map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  },
  scheduledIds: ours,
};

/** Calls back with the reminder's deep link when the person taps one (also for the tap that opened the app). */
export function onReminderTap(open: (url: string) => void) {
  const handle = (r: Notifications.NotificationResponse | null) => {
    const url = r?.notification.request.content.data?.url;
    const id = r?.notification.request.identifier ?? '';
    if (typeof url === 'string' && (id.startsWith(REMINDER_ID_PREFIX) || id.startsWith(TEST_ID_PREFIX))) open(url);
  };
  // Cold start: the tap that launched the app.
  Notifications.getLastNotificationResponseAsync().then((r) => {
    handle(r);
    if (r) void Notifications.clearLastNotificationResponseAsync();
  });
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}

/** Device test tools only: a one-off reminder in `seconds`, on the same channel as real ones. Tapping it opens Notifications settings. */
export async function scheduleTestReminder(seconds: number) {
  await ensureSetUp();
  await Notifications.scheduleNotificationAsync({
    identifier: `${TEST_ID_PREFIX}${Date.now()}`,
    content: {
      title: 'Test reminder',
      body: `Scheduled ${seconds < 60 ? `${seconds} seconds` : `${Math.round(seconds / 60)} minutes`} ago. Tap to open notification settings.`,
      data: { url: '/settings/reminders' },
      sound: false,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: CHANNEL_ID },
  });
}

export type ScheduledSummary = { id: string; title: string; when: string };

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n: number) => String(n).padStart(2, '0');

function describeTrigger(trigger: unknown): string {
  const t = (trigger ?? {}) as Record<string, unknown>;
  if (typeof t.hour === 'number' && typeof t.minute === 'number') {
    const time = `${pad(t.hour)}:${pad(t.minute)}`;
    return typeof t.weekday === 'number' ? `Every ${WEEKDAYS[(t.weekday - 1 + 7) % 7]} at ${time}` : `Every day at ${time}`;
  }
  const at = typeof t.value === 'number' ? t.value : typeof t.date === 'number' ? t.date : null;
  if (at != null) return new Date(at).toLocaleString();
  if (typeof t.seconds === 'number') return `In ${t.seconds} s`;
  return JSON.stringify(t);
}

/** Device test tools only: what the phone itself has scheduled for MindBridge right now. */
export async function listScheduled(): Promise<ScheduledSummary[]> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all
    .filter((n) => n.identifier.startsWith(REMINDER_ID_PREFIX) || n.identifier.startsWith(TEST_ID_PREFIX))
    .map((n) => ({ id: n.identifier, title: n.content.title ?? '', when: describeTrigger(n.trigger) }));
}
