import { practiceStreak } from '@/features/exercises/session';
import { createMemoryStore } from '@/services/storage/keyValueStore';

import { createLocalSessionStore } from '../localSessionStore';
import { createPlaceholderAudioService } from '../placeholderAudio';
import type { ExerciseSession } from '../types';

const session = (id: string, endedAt: string, completed = true): ExerciseSession => ({
  id,
  exerciseId: 'box-breathing',
  startedAt: endedAt,
  endedAt,
  seconds: 240,
  completed,
  sync: 'pending',
});

describe('local exercise session store', () => {
  it('keeps sessions newest first and saves the feeling', async () => {
    const store = createLocalSessionStore(createMemoryStore());
    await store.add(session('a', '2026-12-01T10:00:00Z'));
    await store.add(session('b', '2026-12-02T10:00:00Z', false));
    await store.update('a', { feeling: 'calmer' });
    const all = await store.list();
    expect(all.map((s) => s.id)).toEqual(['b', 'a']);
    expect(all[1].feeling).toBe('calmer');
  });

  it('defaults haptics on and voice off', async () => {
    const store = createLocalSessionStore(createMemoryStore());
    expect(await store.getPrefs()).toEqual({ haptics: true, voice: false });
    await store.setPrefs({ haptics: false, voice: false });
    expect((await store.getPrefs()).haptics).toBe(false);
  });
});

describe('practiceStreak', () => {
  it('counts days in a row with a finished exercise, ignoring early exits', () => {
    const at = (d: number, completed = true) => session(String(d), new Date(2026, 11, d, 12).toISOString(), completed);
    expect(practiceStreak([at(6), at(5), at(4), at(2)], '2026-12-06')).toBe(3);
    expect(practiceStreak([at(6, false), at(5)], '2026-12-06')).toBe(1);
  });
});

describe('placeholder audio packs', () => {
  it('downloads with progress, then reports ready; can fail once', async () => {
    const { service, control } = createPlaceholderAudioService(createMemoryStore(), { stepMs: 1 });
    expect(await service.status('p')).toBe('missing');
    control.failNext = true;
    await expect(service.download('p', () => {})).rejects.toThrow('Download failed');
    const progress: number[] = [];
    await service.download('p', (p) => progress.push(p));
    expect(progress.at(-1)).toBe(1);
    expect(await service.status('p')).toBe('ready');
  });
});
