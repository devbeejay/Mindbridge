import type { QuietHours, ReminderPrefs } from '@/services/checkins/types';

import type { PlannedReminder } from './types';

export const REMINDER_ID_PREFIX = 'mindbridge.';

/** "HH:MM" -> minutes after midnight. */
export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return (h % 24) * 60 + (m % 60);
}

/** Minutes after midnight -> "HH:MM" (wraps past midnight). */
export function fromMinutes(total: number) {
  const m = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** True when the time falls inside quiet hours. Start is quiet, end is not; may cross midnight. */
export function inQuietHours(hhmm: string, quiet: QuietHours) {
  if (!quiet.enabled) return false;
  const t = toMinutes(hhmm);
  const s = toMinutes(quiet.start);
  const e = toMinutes(quiet.end);
  if (s === e) return false; // Empty window.
  return s < e ? t >= s && t < e : t >= s || t < e;
}

/**
 * Where a reminder actually goes. Inside quiet hours it moves to the moment
 * quiet hours end, so it still arrives, just not at night.
 */
export function outsideQuietHours(hhmm: string, quiet: QuietHours) {
  return inQuietHours(hhmm, quiet) ? quiet.end : hhmm;
}

/** Streak nudge: a little after the daily reminder, or 8:30 PM, kept out of quiet hours. */
export function streakNudgeTime(prefs: ReminderPrefs): string | null {
  let at = prefs.dailyReminder ? fromMinutes(toMinutes(prefs.reminderTime) + 90) : '20:30';
  // A nudge that lands in the night would be unkind: send it before quiet hours start instead.
  if (inQuietHours(at, prefs.quietHours)) at = fromMinutes(toMinutes(prefs.quietHours.start) - 30);
  if (inQuietHours(at, prefs.quietHours)) return null;
  // It is only useful later in the day than the daily reminder itself.
  if (prefs.dailyReminder && toMinutes(at) <= toMinutes(outsideQuietHours(prefs.reminderTime, prefs.quietHours))) return null;
  return at;
}

/** Sunday evening, when the weekly reflection is ready. */
export const WEEKLY_REFLECTION = { weekday: 1, time: '18:00' };

export type PlanInput = {
  prefs: ReminderPrefs;
  now: Date;
  /** Today's check-in is done. */
  checkedInToday: boolean;
  /** Days in a row, counting yesterday if today is not done yet (see streakLength). */
  streak: number;
};

function at(day: Date, hhmm: string) {
  const d = new Date(day);
  const m = toMinutes(hhmm);
  d.setHours(Math.floor(m / 60), m % 60, 0, 0);
  return d;
}

function localDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Turns reminder choices into the notifications that should be on the phone.
 * Pure, so it is easy to test; ReminderSync re-runs it whenever choices,
 * check-ins or the day change.
 */
export function planReminders({ prefs, now, checkedInToday, streak }: PlanInput): PlannedReminder[] {
  const plan: PlannedReminder[] = [];

  if (prefs.dailyReminder) {
    const time = outsideQuietHours(prefs.reminderTime, prefs.quietHours);
    const m = toMinutes(time);
    plan.push({
      id: `${REMINDER_ID_PREFIX}daily`,
      kind: 'daily',
      title: 'How are you feeling today?',
      body: 'Your 90-second check-in is ready whenever you are.',
      trigger: { kind: 'daily', hour: Math.floor(m / 60), minute: m % 60 },
      url: '/',
      movedFrom: time !== prefs.reminderTime ? prefs.reminderTime : undefined,
    });
  }

  // "Only if you are about to miss a day": a one-off for today when the
  // streak is alive and today is not done, and for tomorrow once today is
  // done. Checking in re-plans, which cancels the nudge for that day.
  const nudgeAt = prefs.streakNudge ? streakNudgeTime(prefs) : null;
  if (nudgeAt) {
    const days: { date: Date; streak: number }[] = [];
    if (!checkedInToday && streak > 0) days.push({ date: now, streak });
    if (checkedInToday) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      days.push({ date: tomorrow, streak });
    }
    for (const d of days) {
      const when = at(d.date, nudgeAt);
      if (when.getTime() <= now.getTime()) continue;
      plan.push({
        id: `${REMINDER_ID_PREFIX}streak.${localDay(when)}`,
        kind: 'streakNudge',
        title: 'Still time for today’s check-in',
        body: `One tap keeps your ${d.streak}-day streak going. No pressure.`,
        trigger: { kind: 'once', at: when.toISOString() },
        url: '/',
      });
    }
  }

  if (prefs.weeklyReflection) {
    const time = outsideQuietHours(WEEKLY_REFLECTION.time, prefs.quietHours);
    const m = toMinutes(time);
    plan.push({
      id: `${REMINDER_ID_PREFIX}weekly-reflection`,
      kind: 'weeklyReflection',
      title: 'Your weekly reflection is ready',
      body: 'A short look back at your week, whenever you have a moment.',
      trigger: { kind: 'weekly', weekday: WEEKLY_REFLECTION.weekday, hour: Math.floor(m / 60), minute: m % 60 },
      url: '/journal/reflection',
    });
  }

  return plan;
}
