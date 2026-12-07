import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useCheckIns } from '@/features/checkin/CheckInContext';
import { dayKey } from '@/features/checkin/dates';
import { notificationService } from '@/services/notifications';
import { onReminderTap, reminderScheduler } from '@/services/notifications/scheduler';
import { planReminders, type ReminderScheduler } from '@/services/reminders';

/**
 * Keeps the phone's scheduled reminders in step with the person's choices.
 * Re-plans when choices change, when today's check-in is saved (to cancel
 * today's streak nudge) and when the day rolls over. Nothing is scheduled
 * until the person has been asked (promptedAt) and notifications are allowed.
 */
export function ReminderSync({ scheduler = reminderScheduler }: { scheduler?: ReminderScheduler }) {
  const { ready, reminderPrefs, today, streak } = useCheckIns();
  const last = useRef<string | null>(null);
  const day = today?.day ?? dayKey();
  // Back from system settings, notifications may have been turned on or off.
  const [foreground, setForeground] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setForeground((n) => n + 1));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      const allowed = reminderPrefs.promptedAt != null && (await notificationService.getPermission()) === 'granted';
      const plan = allowed ? planReminders({ prefs: reminderPrefs, now: new Date(), checkedInToday: !!today, streak }) : [];
      const key = JSON.stringify(plan);
      if (cancelled || key === last.current) return;
      last.current = key;
      try {
        await (plan.length ? scheduler.apply(plan) : scheduler.cancelAll());
      } catch {
        last.current = null; // Try again on the next change.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, reminderPrefs, today, streak, day, foreground, scheduler]);

  // Tapping a reminder opens its screen.
  useEffect(() => onReminderTap((url) => router.push(url as never)), []);

  return null;
}
