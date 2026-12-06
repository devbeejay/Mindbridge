import type { CheckIn } from '@/services/checkins';
import type { JournalEntry } from '@/services/journal';

import { createTemplateReflectionGenerator } from '../templateReflection';

const entry = (id: string, tags: JournalEntry['tags']): JournalEntry => ({
  id,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  body: 'Some words',
  tags,
  sync: 'pending',
});
const checkIn = (day: string, mood: CheckIn['mood']): CheckIn => ({
  id: day,
  day,
  mood,
  createdAt: `${day}T10:00:00.000Z`,
  updatedAt: `${day}T10:00:00.000Z`,
  sync: 'pending',
});

const gen = createTemplateReflectionGenerator();
const range = { from: '2026-11-30', to: '2026-12-06' };

describe('template weekly reflection', () => {
  it('needs at least two entries', async () => {
    expect(await gen.generate({ entries: [entry('a', [])], checkIns: [], ...range })).toBeNull();
  });

  it('summarises counts and top topics', async () => {
    const r = await gen.generate({
      entries: [entry('a', ['sleep', 'work']), entry('b', ['work']), entry('c', ['sleep']), entry('d', ['work'])],
      checkIns: [checkIn('2026-12-01', 'low'), checkIn('2026-12-02', 'rough'), checkIn('2026-12-03', 'good')],
      ...range,
    });
    expect(r).not.toBeNull();
    expect(r!.summary).toBe('You wrote 4 times this week. You wrote most about work and sleep.');
    expect(r!.headline).toBe('A heavy week. Be gentle with yourself.');
    expect(r!.themes).toEqual(['Work', 'Sleep']);
    expect(r!.suggestions.map((s) => s.id)).toEqual(['walk', 'write-before-bed']);
    expect(r!.source).toBe('template');
  });

  it('never claims to run on the device', async () => {
    const r = await gen.generate({ entries: [entry('a', []), entry('b', [])], checkIns: [], ...range });
    expect(JSON.stringify(r)).not.toMatch(/device/i);
  });
});
