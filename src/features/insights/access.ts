/**
 * Which trend ranges Insights may show. PRD v1.2 freemium tier: 7-day trends
 * are free, 30 and 90-day trends are paid.
 *
 * Insights only talks to this small interface. Payments (Flow 7) owns the
 * real entitlement check in src/services/entitlements; once both are merged,
 * back this with it in one place (see `trendAccess` below):
 *   trendRanges = entitlements.has('longTrends') ? [7, 30, 90] : [7]
 *   openUpgrade = () => router.push('/upgrade')
 */

/** Lengths of the Insights mood timeline. */
export type TrendRange = 7 | 30 | 90;

export type TrendAccess = {
  /** Ranges that can be opened. The others show the locked state. */
  trendRanges: TrendRange[];
};

export interface TrendAccessService {
  get(): Promise<TrendAccess>;
  /** Called again whenever the plan changes (purchase, expiry). Returns an unsubscribe. */
  subscribe(listener: (a: TrendAccess) => void): () => void;
  /** Opens the upgrade screen, or null while there is none; the locked state then hides its button. */
  openUpgrade: (() => void) | null;
}

export const FREE_TRENDS: TrendAccess = { trendRanges: [7] };
export const ALL_TRENDS: TrendAccess = { trendRanges: [7, 30, 90] };

/** A fixed answer, for now and for tests. `set` lets the web preview switch plans. */
export function createStaticTrendAccess(initial: TrendAccess = FREE_TRENDS, openUpgrade: (() => void) | null = null) {
  let current = initial;
  const listeners = new Set<(a: TrendAccess) => void>();
  const service: TrendAccessService & { set(a: TrendAccess): void } = {
    async get() {
      return current;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    openUpgrade,
    set(a) {
      current = a;
      listeners.forEach((l) => l(a));
    },
  };
  return service;
}

const standIn = createStaticTrendAccess();

/** Swap point: free plan (7 days) for everyone until payments is wired in. */
export const trendAccess: TrendAccessService = standIn;

/** Preview builds and tests only: switch the stand-in plan. */
export function setStandInTrendAccess(a: TrendAccess) {
  standIn.set(a);
}
