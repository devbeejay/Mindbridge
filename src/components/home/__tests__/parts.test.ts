import { detailStats, detailTags, longDay, weekLine, weekMoods } from '../parts';
import type { CheckIn } from '@/services/checkins';

describe('Today helpers', () => {
  it('writes the date day first, short under 360 wide', () => {
    const d = new Date(2026, 11, 7);
    expect(longDay(d)).toBe('Monday, 7 December');
    expect(longDay(d, true)).toBe('Mon, 7 Dec');
  });

  it('describes the week without guilt', () => {
    expect(weekLine(0, false)).toBe('Any day is a good day to start');
    expect(weekLine(1, true)).toBe('Day 1. A good start');
    expect(weekLine(1, false)).toBe('Check in today to make it 2 days');
    expect(weekLine(5, true)).toBe('5-day streak');
  });

  it('puts the week of mood faces into words', () => {
    expect(
      weekMoods([
        { day: '2026-12-06', status: 'none' },
        { day: '2026-12-07', status: 'done', mood: 'good' },
        { day: '2026-12-08', status: 'done', mood: 'great' },
      ]),
    ).toBe('Monday good, Tuesday great');
    expect(weekMoods([{ day: '2026-12-08', status: 'today' }])).toBe('');
  });

  it('turns check-in detail into tags', () => {
    const c: CheckIn = {
      id: 'x',
      day: '2026-12-07',
      mood: 'okay',
      createdAt: '2026-12-07T10:00:00.000Z',
      updatedAt: '2026-12-07T10:00:00.000Z',
      detail: { energy: 'low', sleep: '5to6', workload: 'heavy' },
    } as CheckIn;
    expect(detailTags(c)).toEqual(['Low energy', '5-6h sleep', 'Heavy workload']);
    expect(detailTags({ ...c, detail: undefined })).toEqual([]);
    expect(detailStats(c)).toEqual([
      { label: 'Energy', icon: 'bolt', value: 'Low' },
      { label: 'Sleep', icon: 'moon', value: '5-6h' },
      { label: 'Workload', icon: 'briefcase', value: 'Heavy' },
    ]);
    expect(detailStats({ ...c, detail: undefined })).toEqual([]);
  });
});
