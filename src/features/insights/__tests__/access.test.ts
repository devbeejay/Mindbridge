import type { Subscription } from '@/services/payments/types';

import { ALL_TRENDS, createEntitlementTrendAccess, createStaticTrendAccess, FREE_TRENDS, type TrendAccess } from '../access';

describe('stand-in trend access', () => {
  it('starts on the free plan with 7-day trends only', async () => {
    const s = createStaticTrendAccess();
    expect(await s.get()).toEqual({ trendRanges: [7] });
    expect(s.openUpgrade).toBeNull();
  });

  it('tells subscribers when the plan changes', () => {
    const s = createStaticTrendAccess();
    const seen: number[] = [];
    const off = s.subscribe((a) => seen.push(a.trendRanges.length));
    s.set(ALL_TRENDS);
    off();
    s.set(FREE_TRENDS);
    expect(seen).toEqual([3]);
  });
});

describe('trend access from MindBridge+ entitlements', () => {
  const now = new Date('2026-12-07T10:00:00Z');
  const sub = (endsAt: string) =>
    ({
      id: 's1',
      planId: 'plus-monthly',
      source: 'mock',
      method: 'card',
      startedAt: '2026-12-01T00:00:00Z',
      currentPeriodEndsAt: endsAt,
      autoRenews: true,
    }) as unknown as Subscription;

  function fakeSource(initial: Subscription | null) {
    let state = { subscription: initial };
    const listeners = new Set<() => void>();
    return {
      getState: () => state,
      subscribe(l: () => void) {
        listeners.add(l);
        return () => listeners.delete(l);
      },
      set(s: Subscription | null) {
        state = { subscription: s };
        listeners.forEach((l) => l());
      },
    };
  }

  it('gives 7-day trends only without MindBridge+', async () => {
    const s = createEntitlementTrendAccess(fakeSource(null), null, () => now);
    expect(await s.get()).toEqual(FREE_TRENDS);
  });

  it('unlocks 30 and 90 days while MindBridge+ is active, and locks them when it ends', async () => {
    const src = fakeSource(sub('2027-01-07T00:00:00Z'));
    const s = createEntitlementTrendAccess(src, null, () => now);
    expect(await s.get()).toEqual(ALL_TRENDS);
    const seen: TrendAccess[] = [];
    const off = s.subscribe((a) => seen.push(a));
    src.set(sub('2026-12-01T00:00:00Z'));
    off();
    expect(seen).toEqual([FREE_TRENDS]);
  });

  it('opens the upgrade screen from the locked state', () => {
    const open = jest.fn();
    createEntitlementTrendAccess(fakeSource(null), open).openUpgrade?.();
    expect(open).toHaveBeenCalled();
  });
});
