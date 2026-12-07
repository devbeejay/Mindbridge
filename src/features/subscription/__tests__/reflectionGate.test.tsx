import { act, renderHook, waitFor } from '@testing-library/react-native';

import { reflectionNote, useReflectionGate } from '@/features/subscription/reflectionGate';
import { createSubscriptionState } from '@/features/subscription/subscriptionState';
import { createLocalSubscriptionStore, createMockPaymentProvider } from '@/services/payments';
import type { WeeklyReflection } from '@/services/reflection';
import { createMemoryStore } from '@/services/storage/keyValueStore';

const reflection = (summary: string): WeeklyReflection => ({
  from: '2026-12-01',
  to: '2026-12-07',
  summary,
  headline: 'A mixed week.',
  themes: [],
  noticed: 'n',
  suggestions: [],
  promptId: 'reflection-helped',
  source: 'template',
});

function setup() {
  const provider = createMockPaymentProvider({ latency: 0 });
  return { api: createSubscriptionState(createLocalSubscriptionStore(createMemoryStore()), provider), provider };
}

describe('useReflectionGate', () => {
  it('opens 3 new reflections a week on the free tier, then shows the limit', async () => {
    const { api } = setup();
    const { result, rerender } = await renderHook(({ r }: { r: WeeklyReflection }) => useReflectionGate(r, api), { initialProps: { r: reflection('one') } });
    await waitFor(() => expect(result.current.access).toBe('open'));
    expect(reflectionNote(result.current)).toBe('3 of 3 free reflections left this week');

    for (const s of ['one', 'two', 'three']) {
      await rerender({ r: reflection(s) });
      expect(result.current.access).toBe('open');
      await act(async () => result.current.record());
    }
    expect(reflectionNote(result.current)).toBe('0 of 3 free reflections left this week');
    // The last one opened can still be read again.
    expect(result.current.access).toBe('open');

    await rerender({ r: reflection('four') });
    expect(result.current.access).toBe('limit');
    expect(reflectionNote(result.current)).toBe('Free limit reached. See MindBridge+');
  });

  it('has no limit and no note on MindBridge+', async () => {
    const { api } = setup();
    await act(async () => void (await api.checkout({ planId: 'plus-monthly', method: 'card', withTrial: false })));
    await api.replace({ ...api.getState(), usage: { weekStart: '2000-01-03', reflections: 3 } });
    const { result } = await renderHook(() => useReflectionGate(reflection('x'), api));
    await waitFor(() => expect(result.current.access).toBe('open'));
    expect(result.current.quota).toBeNull();
    expect(reflectionNote(result.current)).toBeUndefined();
  });
});
