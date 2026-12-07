import type { Subscription } from '@/services/payments';

import { canReflect, entitlementsFor, reflectionQuota, weekStartOf } from '..';

const sub = (patch: Partial<Subscription> = {}): Subscription => ({
  id: 's',
  planId: 'plus-monthly',
  source: 'mock',
  method: 'card',
  startedAt: '2026-11-01T00:00:00Z',
  currentPeriodEndsAt: '2026-12-01T00:00:00Z',
  autoRenews: true,
  ...patch,
});

describe('entitlements', () => {
  const now = new Date('2026-11-20T12:00:00Z');

  it('is free with no subscription', () => {
    const e = entitlementsFor(null, now);
    expect(e.tier).toBe('free');
    expect(e.has('longTrends')).toBe(false);
  });

  it('gives Plus during a trial and after cancelling, until the period ends', () => {
    expect(entitlementsFor(sub({ trialEndsAt: '2026-11-25T00:00:00Z', currentPeriodEndsAt: '2026-11-25T00:00:00Z' }), now).inTrial).toBe(true);
    const cancelled = entitlementsFor(sub({ cancelledAt: '2026-11-10T00:00:00Z', autoRenews: false }), now);
    expect(cancelled.tier).toBe('plus');
    expect(cancelled.has('unlimitedReflections')).toBe(true);
    expect(entitlementsFor(sub(), new Date('2026-12-02T00:00:00Z')).tier).toBe('free');
  });

  it('counts free reflections per week and resets on Monday', () => {
    // 20 Nov 2026 is a Friday; the week starts Monday 16 Nov.
    const local = new Date(2026, 10, 20, 12);
    expect(weekStartOf(local)).toBe('2026-11-16');
    const usage = { weekStart: '2026-11-16', reflections: 3 };
    const q = reflectionQuota(usage, local);
    expect(q).toMatchObject({ used: 3, limit: 3, remaining: 0 });
    expect(new Date(q.resetsAt).getDay()).toBe(1);
    expect(canReflect(entitlementsFor(null, local), usage, local)).toBe(false);
    expect(canReflect(entitlementsFor(sub({ currentPeriodEndsAt: '2027-01-01T00:00:00Z' }), local), usage, local)).toBe(true);
    expect(reflectionQuota(usage, new Date(2026, 10, 23, 8)).used).toBe(0);
  });
});
