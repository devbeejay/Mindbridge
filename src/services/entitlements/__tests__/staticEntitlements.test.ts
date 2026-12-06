import { createStaticEntitlements, FREE, PREMIUM } from '..';

describe('stand-in entitlements', () => {
  it('starts on the free plan with 7-day trends only', async () => {
    const s = createStaticEntitlements();
    expect(await s.get()).toEqual(FREE);
    expect(FREE.trendRanges).toEqual([7]);
    expect(s.openUpgrade).toBeNull();
  });

  it('tells subscribers when the plan changes', () => {
    const s = createStaticEntitlements();
    const seen: string[] = [];
    const off = s.subscribe((e) => seen.push(e.plan));
    s.set(PREMIUM);
    off();
    s.set(FREE);
    expect(seen).toEqual(['premium']);
  });
});
