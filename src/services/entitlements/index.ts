import { createStaticEntitlements } from './freeEntitlements';
import type { EntitlementService, Entitlements } from './types';

export * from './types';
export { createStaticEntitlements, FREE, PREMIUM } from './freeEntitlements';

const standIn = createStaticEntitlements();

/** Swap point: the app's entitlement check. Free plan only until payments (Flow 7) lands. */
export const entitlementService: EntitlementService = standIn;

/** Preview builds and tests only: switch the stand-in plan. */
export function setStandInEntitlements(e: Entitlements) {
  standIn.set(e);
}
