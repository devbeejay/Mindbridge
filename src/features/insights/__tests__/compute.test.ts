import type { CheckIn, MoodId } from '@/services/checkins';
import type { JournalEntry } from '@/services/journal';

import {
  buildTimeline,
  changeLabel,
  chartDescription,
  dayStatus,
  lastSevenDays,
  longestStreak,
  monthGrid,
  moodForScore,
  patternLine,
  summarize,
} from '../compute';

const TODAY = '2026-11-11'; // a Wednesday

function ci(day: string, mood: MoodId): CheckIn {
  return { id: day, day, mood, createdAt: `${day}T20:00:00Z`, updatedAt: `${day}T20:00:00Z`, sync: 'pending' };
}

function shift(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number);
  const x = new Date(y, m - 1, d + n);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

describe('buildTimeline', () => {
  it('has one point a day for 7 and 30 days, ending today', () => {
    const t7 = buildTimeline([ci(TODAY, 'great'), ci(shift(TODAY, -2), 'low')], 7, TODAY);
    expect(t7).toHaveLength(7);
    expect(t7[6]).toMatchObject({ from: TODAY, to: TODAY, score: 5, count: 1 });
    expect(t7[4].score).toBe(2);
    expect(t7[5].score).toBeNull();
    expect(buildTimeline([], 30, TODAY)).toHaveLength(30);
  });

  it('groups 90 days into 13 weekly averages covering exactly 90 days', () => {
    const t = buildTimeline([ci(TODAY, 'great'), ci(shift(TODAY, -1), 'okay')], 90, TODAY);
    expect(t).toHaveLength(13);
    expect(t[12]).toMatchObject({ to: TODAY, from: shift(TODAY, -6), score: 4, count: 2 });
    expect(t[0].from).toBe(shift(TODAY, -89));
  });
});

describe('summarize', () => {
  const entries = [
    { id: 'a', createdAt: '2026-11-10T09:00:00', updatedAt: '', body: 'x', tags: [], sync: 'pending' },
    { id: 'b', createdAt: '2026-10-01T09:00:00', updatedAt: '', body: 'x', tags: [], sync: 'pending' },
  ] as JournalEntry[];

  it('counts check-ins and journal entries in the range only', () => {
    const s = summarize([ci(TODAY, 'good'), ci(shift(TODAY, -8), 'low')], entries, 7, TODAY);
    expect(s.checkInCount).toBe(1);
    expect(s.journalCount).toBe(1);
    expect(s.averageMood).toBe('good');
  });

  it('compares with the range before only when both have 3 check-ins', () => {
    const now = [0, 1, 2].map((i) => ci(shift(TODAY, -i), 'good'));
    const before = [7, 8, 9].map((i) => ci(shift(TODAY, -i), 'okay'));
    expect(summarize([...now, ...before], [], 7, TODAY).change).toBe(33);
    expect(summarize([...now, ...before.slice(1)], [], 7, TODAY).change).toBeNull();
  });

  it('names a clearly brighter weekday as a pattern', () => {
    // Saturdays great, everything else okay, over 30 days.
    const list: CheckIn[] = [];
    for (let i = 0; i < 30; i++) {
      const day = shift(TODAY, -i);
      const sat = new Date(`${day}T12:00:00`).getDay() === 6;
      list.push(ci(day, sat ? 'great' : 'okay'));
    }
    const s = summarize(list, [], 30, TODAY);
    expect(s.brightestWeekday).toBe(6);
    expect(patternLine(s)).toBe('Saturdays were usually your brightest days.');
    expect(chartDescription(s)).toContain('mostly Okay, from 30 check-ins');
  });

  it('finds no pattern in an even month', () => {
    const list = Array.from({ length: 30 }, (_, i) => ci(shift(TODAY, -i), 'okay'));
    expect(summarize(list, [], 30, TODAY).brightestWeekday).toBeNull();
  });

  it('describes an empty range', () => {
    expect(chartDescription(summarize([], [], 90, TODAY))).toBe('No check-ins in the last 90 days.');
  });
});

describe('labels', () => {
  it('words the change', () => {
    expect(changeLabel(12, 30)).toBe('Up 12% vs the 30 days before');
    expect(changeLabel(-5, 7)).toBe('Down 5% vs the 7 days before');
    expect(changeLabel(0, 90)).toBe('Same as the 90 days before');
  });

  it('rounds scores to moods', () => {
    expect(moodForScore(1)).toBe('rough');
    expect(moodForScore(3.4)).toBe('okay');
    expect(moodForScore(4.6)).toBe('great');
  });
});

describe('streaks', () => {
  it('finds the longest run ever', () => {
    expect(longestStreak([])).toBe(0);
    expect(longestStreak(['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-03'])).toBe(3);
  });

  it('marks days for the calendar', () => {
    const done = new Set(['2026-11-01', '2026-11-03']);
    expect(dayStatus('2026-11-01', done, '2026-11-01', TODAY)).toBe('done');
    expect(dayStatus('2026-11-02', done, '2026-11-01', TODAY)).toBe('missed');
    expect(dayStatus('2026-10-30', done, '2026-11-01', TODAY)).toBe('none');
    expect(dayStatus(TODAY, done, '2026-11-01', TODAY)).toBe('today');
    expect(dayStatus('2026-11-12', done, '2026-11-01', TODAY)).toBe('future');
  });

  it('lists the last seven days, oldest first', () => {
    expect(lastSevenDays(TODAY)).toEqual([
      '2026-11-05', '2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09', '2026-11-10', TODAY,
    ]);
  });

  it('lays out November 2026 Monday first', () => {
    const weeks = monthGrid(2026, 10);
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01']); // 1 Nov is a Sunday
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
});
