import { defaultReminderPrefs, type ReminderPrefs } from '@/services/checkins';

import { inQuietHours, outsideQuietHours, planReminders, streakNudgeTime } from '../planner';

const prefs = (patch: Partial<ReminderPrefs> = {}): ReminderPrefs => ({ ...defaultReminderPrefs, promptedAt: '2026-12-01T10:00:00Z', ...patch });
const quiet = { enabled: true, start: '22:00', end: '07:00' };
// Saturday 6 Dec 2026, 9 AM local.
const morning = new Date(2026, 11, 6, 9, 0);

describe('quiet hours', () => {
  it('covers a window that crosses midnight, start included and end excluded', () => {
    expect(inQuietHours('22:00', quiet)).toBe(true);
    expect(inQuietHours('23:30', quiet)).toBe(true);
    expect(inQuietHours('03:00', quiet)).toBe(true);
    expect(inQuietHours('07:00', quiet)).toBe(false);
    expect(inQuietHours('21:59', quiet)).toBe(false);
  });

  it('covers a same-day window', () => {
    const q = { enabled: true, start: '13:00', end: '15:00' };
    expect(inQuietHours('14:00', q)).toBe(true);
    expect(inQuietHours('15:00', q)).toBe(false);
  });

  it('does nothing when turned off', () => {
    expect(inQuietHours('23:00', { ...quiet, enabled: false })).toBe(false);
  });

  it('moves a time inside quiet hours to when they end', () => {
    expect(outsideQuietHours('23:00', quiet)).toBe('07:00');
    expect(outsideQuietHours('20:00', quiet)).toBe('20:00');
  });
});

describe('planReminders', () => {
  it('schedules the daily reminder at the chosen time', () => {
    const plan = planReminders({ prefs: prefs({ streakNudge: false }), now: morning, checkedInToday: false, streak: 0 });
    expect(plan).toEqual([expect.objectContaining({ id: 'mindbridge.daily', trigger: { kind: 'daily', hour: 20, minute: 0 } })]);
  });

  it('moves the daily reminder out of quiet hours and says so', () => {
    const [daily] = planReminders({ prefs: prefs({ reminderTime: '23:00', streakNudge: false }), now: morning, checkedInToday: false, streak: 0 });
    expect(daily.trigger).toEqual({ kind: 'daily', hour: 7, minute: 0 });
    expect(daily.movedFrom).toBe('23:00');
  });

  it('plans nothing when every reminder is off', () => {
    const plan = planReminders({
      prefs: prefs({ dailyReminder: false, streakNudge: false, weeklyReflection: false }),
      now: morning,
      checkedInToday: false,
      streak: 3,
    });
    expect(plan).toEqual([]);
  });

  it('nudges today only when a streak is about to be missed', () => {
    const nudges = (checkedInToday: boolean, streak: number) =>
      planReminders({ prefs: prefs(), now: morning, checkedInToday, streak }).filter((r) => r.kind === 'streakNudge');

    expect(nudges(false, 0)).toHaveLength(0); // No streak to keep.
    const [today] = nudges(false, 4);
    expect(today.id).toBe('mindbridge.streak.2026-12-06');
    expect(new Date((today.trigger as { at: string }).at).getHours()).toBe(21); // 8 PM reminder + 90 min.
    expect(today.body).toContain('4-day streak');

    // Checked in today: today's nudge is gone and tomorrow's is planned instead.
    const after = nudges(true, 5);
    expect(after.map((r) => r.id)).toEqual(['mindbridge.streak.2026-12-07']);
  });

  it('skips a nudge time that has already passed today', () => {
    const late = new Date(2026, 11, 6, 21, 45);
    const plan = planReminders({ prefs: prefs(), now: late, checkedInToday: false, streak: 2 });
    expect(plan.some((r) => r.kind === 'streakNudge')).toBe(false);
  });

  it('keeps the nudge out of quiet hours', () => {
    expect(streakNudgeTime(prefs({ reminderTime: '21:00' }))).toBe('21:30'); // 22:30 is quiet: 30 min before 22:00.
    expect(streakNudgeTime(prefs({ reminderTime: '21:45' }))).toBeNull(); // No room after the reminder.
    expect(streakNudgeTime(prefs({ dailyReminder: false }))).toBe('20:30');
  });

  it('schedules the weekly reflection on Sunday evening', () => {
    const plan = planReminders({ prefs: prefs({ dailyReminder: false, weeklyReflection: true }), now: morning, checkedInToday: false, streak: 0 });
    expect(plan).toEqual([
      expect.objectContaining({ id: 'mindbridge.weekly-reflection', trigger: { kind: 'weekly', weekday: 1, hour: 18, minute: 0 }, url: '/journal/reflection' }),
    ]);
  });
});
