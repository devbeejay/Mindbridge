import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { REMINDER_ID_PREFIX, type PlannedReminder, type ReminderScheduler } from '@/services/reminders';

const CHANNEL_ID = 'reminders';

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
    if (typeof url === 'string' && r?.notification.request.identifier.startsWith(REMINDER_ID_PREFIX)) open(url);
  };
  // Cold start: the tap that launched the app.
  Notifications.getLastNotificationResponseAsync().then((r) => {
    handle(r);
    if (r) void Notifications.clearLastNotificationResponseAsync();
  });
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
