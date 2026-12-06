import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useCheckIns } from '@/features/checkin/CheckInContext';
import { formatClock } from '@/features/checkin/dates';
import type { QuietHours, ReminderPrefs } from '@/services/checkins';
import { notificationService, type NotificationPermission } from '@/services/notifications';

/**
 * Reminder choices plus the phone's notification permission, for the
 * settings screens. Turning a reminder on asks for permission the first time.
 */
export function useReminderSettings() {
  const { reminderPrefs, saveReminderPrefs } = useCheckIns();
  const [permission, setPermission] = useState<NotificationPermission | null>(null);

  const refresh = useCallback(async () => setPermission(await notificationService.getPermission()), []);
  useEffect(() => {
    let alive = true;
    notificationService.getPermission().then((p) => alive && setPermission(p));
    // Back from system settings, the answer may have changed.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void refresh());
    return () => {
      alive = false;
      sub.remove();
    };
  }, [refresh]);

  const update = useCallback(
    async (patch: Partial<ReminderPrefs>) => {
      const next = { ...reminderPrefs, ...patch, promptedAt: reminderPrefs.promptedAt ?? new Date().toISOString() };
      await saveReminderPrefs(next);
      const turningOn = patch.dailyReminder || patch.streakNudge || patch.weeklyReflection;
      if (turningOn && permission === 'undetermined') setPermission(await notificationService.requestPermission());
    },
    [reminderPrefs, saveReminderPrefs, permission],
  );

  const allow = useCallback(async () => {
    if (permission === 'denied') await notificationService.openSettings();
    else await notificationService.requestPermission();
    await refresh();
    if (!reminderPrefs.promptedAt) await saveReminderPrefs({ ...reminderPrefs, promptedAt: new Date().toISOString() });
  }, [permission, refresh, reminderPrefs, saveReminderPrefs]);

  return { prefs: reminderPrefs, update, permission, allow };
}

/** "10:00 PM to 7:00 AM" or "Off". */
export function quietHoursLabel(q: QuietHours) {
  return q.enabled ? `${formatClock(q.start)} to ${formatClock(q.end)}` : 'Off';
}

/** One line for Profile: "Daily at 8:00 PM · quiet 10:00 PM to 7:00 AM". */
export function reminderSummary(p: ReminderPrefs) {
  const daily = p.dailyReminder ? `Daily at ${formatClock(p.reminderTime)}` : 'Daily reminder off';
  return p.quietHours.enabled ? `${daily} · quiet hours on` : daily;
}
