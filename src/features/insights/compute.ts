import { dayKey, streakLength } from '@/features/checkin/dates';
import { addDays } from '@/features/journal/format';
import type { CheckIn, MoodId } from '@/services/checkins';
import type { TrendRange } from '@/services/entitlements';
import type { JournalEntry } from '@/services/journal';

/**
 * Pure maths behind Insights (Figma Flow 5). Everything here works on the
 * check-ins and journal entries saved on the device; nothing is sent.
 */

/** Check-ins needed before the mood chart is drawn (Figma "Insights · first week"). */
export const WARM_UP_CHECKINS = 7;

/** Mood as a number for the chart: Rough 1 to Great 5. */
export const moodScore: Record<MoodId, number> = { rough: 1, low: 2, okay: 3, good: 4, great: 5 };
const moodByScore: MoodId[] = ['rough', 'low', 'okay', 'good', 'great'];

/** Nearest mood for an average score. */
export function moodForScore(score: number): MoodId {
  return moodByScore[Math.min(4, Math.max(0, Math.round(score) - 1))];
}

export const moodWord: Record<MoodId, string> = { great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', rough: 'Rough' };

export function dateOf(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "Oct 13" */
export function shortDate(day: string) {
  return dateOf(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const weekdayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const weekdayLong = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* -------------------------------------------------------------------------- */
/* Mood timeline                                                              */
/* -------------------------------------------------------------------------- */

export type TimelinePoint = {
  /** First and last day this point covers (the same day for 7 and 30 days). */
  from: string;
  to: string;
  /** Average mood score, or null when there was no check-in. */
  score: number | null;
  count: number;
};

/**
 * One point a day for 7 and 30 days. 90 days is drawn as 13 weekly averages,
 * so the line stays readable on a phone; the oldest week is one day short.
 */
export function buildTimeline(checkIns: CheckIn[], range: TrendRange, today = dayKey()): TimelinePoint[] {
  const byDay = new Map(checkIns.map((c) => [c.day, moodScore[c.mood]]));
  const bucket = range === 90 ? 7 : 1;
  const points: TimelinePoint[] = [];
  let to = today;
  let remaining = range;
  while (remaining > 0) {
    const len = Math.min(bucket, remaining);
    const from = addDays(to, -(len - 1));
    let sum = 0;
    let count = 0;
    for (let i = 0; i < len; i++) {
      const s = byDay.get(addDays(from, i));
      if (s != null) {
        sum += s;
        count += 1;
      }
    }
    points.unshift({ from, to, score: count ? sum / count : null, count });
    to = addDays(from, -1);
    remaining -= len;
  }
  return points;
}

/* -------------------------------------------------------------------------- */
/* Summary                                                                    */
/* -------------------------------------------------------------------------- */

export type TrendSummary = {
  range: TrendRange;
  from: string;
  to: string;
  checkInCount: number;
  journalCount: number;
  /** Average score in the range, null without check-ins. */
  average: number | null;
  averageMood: MoodId | null;
  /**
   * Whole-number % change of the average against the range before it, or
   * null when either range has fewer than 3 check-ins (too little to compare).
   */
  change: number | null;
  /** Weekday (0 = Sunday) that was clearly brighter than the rest, if any. */
  brightestWeekday: number | null;
};

const MIN_TO_COMPARE = 3;

function average(list: CheckIn[]) {
  if (!list.length) return null;
  return list.reduce((s, c) => s + moodScore[c.mood], 0) / list.length;
}

export function inRange(day: string, from: string, to: string) {
  return day >= from && day <= to;
}

/**
 * A weekday is "brightest" when it averages at least half a mood step above
 * the range as a whole. 30 and 90 days need it on two or more weeks, so one
 * good Saturday is not called a pattern.
 */
function brightestWeekday(list: CheckIn[], overall: number, range: TrendRange) {
  if (list.length < (range === 7 ? 4 : 7)) return null;
  const minTimes = range === 7 ? 1 : 2;
  const groups = new Map<number, number[]>();
  for (const c of list) {
    const wd = dateOf(c.day).getDay();
    groups.set(wd, [...(groups.get(wd) ?? []), moodScore[c.mood]]);
  }
  let best: { wd: number; avg: number } | null = null;
  let tie = false;
  for (const [wd, scores] of groups) {
    if (scores.length < minTimes) continue;
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    if (!best || avg > best.avg) {
      best = { wd, avg };
      tie = false;
    } else if (avg === best.avg) tie = true;
  }
  if (!best || tie || best.avg - overall < 0.5) return null;
  return best.wd;
}

export function summarize(
  checkIns: CheckIn[],
  entries: JournalEntry[],
  range: TrendRange,
  today = dayKey(),
): TrendSummary {
  const from = addDays(today, -(range - 1));
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -(range - 1));
  const current = checkIns.filter((c) => inRange(c.day, from, today));
  const previous = checkIns.filter((c) => inRange(c.day, prevFrom, prevTo));
  const avg = average(current);
  const prevAvg = average(previous);
  const change =
    avg != null && prevAvg != null && current.length >= MIN_TO_COMPARE && previous.length >= MIN_TO_COMPARE
      ? Math.round(((avg - prevAvg) / prevAvg) * 100)
      : null;
  return {
    range,
    from,
    to: today,
    checkInCount: current.length,
    journalCount: entries.filter((e) => inRange(dayKey(new Date(e.createdAt)), from, today)).length,
    average: avg,
    averageMood: avg == null ? null : moodForScore(avg),
    change,
    brightestWeekday: avg == null ? null : brightestWeekday(current, avg, range),
  };
}

/** "Up 12% vs the 30 days before", "Same as the 7 days before". */
export function changeLabel(change: number, range: TrendRange) {
  const before = `the ${range} days before`;
  if (change === 0) return `Same as ${before}`;
  return `${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)}% vs ${before}`;
}

/** Pattern line under the chart (PRD v1.2: "pattern annotations"). */
export function patternLine(s: TrendSummary) {
  if (s.brightestWeekday == null) return null;
  const day = weekdayLong[s.brightestWeekday];
  return s.range === 7 ? `${day} was your brightest day this week.` : `${day}s were usually your brightest days.`;
}

/** What a screen reader hears for the chart: the same facts the chart shows. */
export function chartDescription(s: TrendSummary) {
  const span = `the last ${s.range} days`;
  if (!s.averageMood) return `No check-ins in ${span}.`;
  const parts = [
    `Mood over ${span}: mostly ${moodWord[s.averageMood]}, from ${s.checkInCount} check-in${s.checkInCount === 1 ? '' : 's'}.`,
  ];
  if (s.change != null) parts.push(`${changeLabel(s.change, s.range)}.`);
  const pattern = patternLine(s);
  if (pattern) parts.push(pattern);
  return parts.join(' ');
}

/* -------------------------------------------------------------------------- */
/* Streaks                                                                    */
/* -------------------------------------------------------------------------- */

export { streakLength };

/** Longest run of days in a row with a check-in, ever. */
export function longestStreak(days: Iterable<string>) {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export type DayStatus = 'done' | 'missed' | 'today' | 'future' | 'none';

/**
 * How a day is drawn on the streak strip and calendar. "missed" is a past
 * day after the first ever check-in; days before it are left plain, so a new
 * person doesn't open a calendar full of empty circles.
 */
export function dayStatus(day: string, done: Set<string>, firstDay: string | null, today = dayKey()): DayStatus {
  if (done.has(day)) return 'done';
  if (day === today) return 'today';
  if (day > today) return 'future';
  if (firstDay && day > firstDay) return 'missed';
  return 'none';
}

/** The last 7 days, oldest first, for the streak card (Figma: Thu ... Wed). */
export function lastSevenDays(today = dayKey()) {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

/** Weeks of a month, Monday first (Figma: M T W T F S S). Empty cells are null. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => dayKey(new Date(year, month, i + 1))),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
