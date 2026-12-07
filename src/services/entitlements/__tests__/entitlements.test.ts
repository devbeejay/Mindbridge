import type { Subscription } from '@/services/payments';

import { canReflect, entitlementsFor, recordReflectionUse, reflectionAccess, reflectionKey, reflectionQuota, weekStartOf } from '..';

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

  describe('weekly reflection limit', () => {
    const local = new Date(2026, 10, 20, 12);
    const free = entitlementsFor(null, local);
    const base = { from: '2026-11-14', to: '2026-11-20', headline: 'A mixed week.', summary: 'You wrote twice this week.', noticed: 'x', themes: ['Work'] };

    it('keys the reflection by day, so writing more the same day costs nothing', () => {
      const later = { ...base, summary: 'You wrote 3 times this week.' };
      expect(reflectionKey(base)).toBe(reflectionKey(later));
      const tomorrow = { ...base, from: '2026-11-15', to: '2026-11-21' };
      expect(reflectionKey(base)).not.toBe(reflectionKey(tomorrow));
    });

    it('lets a free user open reflections on 3 days a week, and reopen them', () => {
      let usage = null as ReturnType<typeof recordReflectionUse> | null;
      for (const k of ['a', 'b', 'c']) {
        expect(reflectionAccess(free, usage, k, local)).toBe('open');
        usage = recordReflectionUse(usage, k, local);
      }
      expect(usage!.reflections).toBe(3);
      expect(reflectionAccess(free, usage, 'd', local)).toBe('limit');
      // Reopening one already counted is free and adds nothing.
      expect(reflectionAccess(free, usage, 'b', local)).toBe('open');
      expect(recordReflectionUse(usage, 'b', local).reflections).toBe(3);
      expect(recordReflectionUse(usage, 'd', local).reflections).toBe(3);
      // Next Monday the allowance is back.
      expect(reflectionAccess(free, usage, 'd', new Date(2026, 10, 23, 8))).toBe('open');
    });

    it('never limits MindBridge+', () => {
      const plus = entitlementsFor(sub({ currentPeriodEndsAt: '2027-01-01T00:00:00Z' }), local);
      expect(reflectionAccess(plus, { weekStart: '2026-11-16', reflections: 3, opened: [] }, 'z', local)).toBe('open');
    });
  });
});
