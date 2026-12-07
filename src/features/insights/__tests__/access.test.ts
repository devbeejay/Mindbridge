import { ALL_TRENDS, createStaticTrendAccess, FREE_TRENDS } from '../access';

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
