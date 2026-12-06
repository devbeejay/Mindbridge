import type { EntitlementService, Entitlements } from './types';

export const FREE: Entitlements = { plan: 'free', trendRanges: [7] };
export const PREMIUM: Entitlements = { plan: 'premium', trendRanges: [7, 30, 90] };

/**
 * Stand-in until payments (Flow 7) is built: everyone is on the free plan.
 * `set` exists for tests and the web preview's plan switch.
 */
export function createStaticEntitlements(initial: Entitlements = FREE, openUpgrade: (() => void) | null = null) {
  let current = initial;
  const listeners = new Set<(e: Entitlements) => void>();
  const service: EntitlementService & { set(e: Entitlements): void } = {
    async get() {
      return current;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    openUpgrade,
    set(e) {
      current = e;
      listeners.forEach((l) => l(e));
    },
  };
  return service;
}
