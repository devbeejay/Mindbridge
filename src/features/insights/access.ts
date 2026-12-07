import { router, type Href } from 'expo-router';

import { subscriptionState } from '@/features/subscription/subscriptionState';
import { entitlementsFor } from '@/services/entitlements';
import type { Subscription } from '@/services/payments/types';

/**
 * Which trend ranges Insights may show. PRD v1.2 freemium tier: 7-day trends
 * are free, 30 and 90-day trends are MindBridge+ (entitlement 'longTrends').
 *
 * Insights only talks to this small interface. `trendAccess` below is backed
 * by the payments flow's subscription state and entitlements.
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

/** Just what this needs from the subscription state (src/features/subscription). */
export type SubscriptionSource = {
  getState(): { subscription: Subscription | null };
  subscribe(listener: () => void): () => void;
};

/** Trend access from MindBridge+ entitlements, updated whenever the plan changes. */
export function createEntitlementTrendAccess(
  source: SubscriptionSource,
  openUpgrade: (() => void) | null,
  now: () => Date = () => new Date(),
): TrendAccessService {
  const read = (): TrendAccess =>
    entitlementsFor(source.getState().subscription, now()).has('longTrends') ? ALL_TRENDS : FREE_TRENDS;
  return {
    async get() {
      return read();
    },
    subscribe(listener) {
      return source.subscribe(() => listener(read()));
    },
    openUpgrade,
  };
}

/** Preview builds only: `?plan=free|plus` on /insights overrides the real plan. */
let previewOverride: TrendAccess | null = null;
const previewListeners = new Set<(a: TrendAccess) => void>();

function withPreviewOverride(real: TrendAccessService): TrendAccessService {
  return {
    async get() {
      return previewOverride ?? real.get();
    },
    subscribe(listener) {
      previewListeners.add(listener);
      const off = real.subscribe((a) => listener(previewOverride ?? a));
      return () => {
        previewListeners.delete(listener);
        off();
      };
    },
    openUpgrade: real.openUpgrade,
  };
}

/** What Insights uses: the real plan, with the preview override on top. */
export const trendAccess: TrendAccessService = withPreviewOverride(
  createEntitlementTrendAccess(subscriptionState, () => router.push('/upgrade' as Href)),
);

/** Preview builds and tests only: pretend to be on this plan. */
export function setStandInTrendAccess(a: TrendAccess) {
  previewOverride = a;
  previewListeners.forEach((l) => l(a));
}
