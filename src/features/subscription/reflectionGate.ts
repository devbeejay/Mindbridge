import { reflectionAccess, reflectionKey, type Quota, type ReflectionAccess } from '@/services/entitlements';
import type { WeeklyReflection } from '@/services/reflection';

import { useSubscription, type SubscriptionApi } from './subscriptionState';

export type ReflectionGate = {
  /** 'loading' until the saved plan and usage have been read. */
  access: ReflectionAccess | 'loading';
  /** Null on MindBridge+, where reflections are unlimited. */
  quota: Quota | null;
  key: string | null;
  /** Count this reflection (free tier, once a week per reflection). */
  record(): void;
};

/**
 * Free weekly limit on the journal's weekly reflection (Flow 7 "Free limit
 * reached"). Free users can open freeLimits.reflectionsPerWeek different
 * reflections a week; MindBridge+ has no limit.
 */
export function useReflectionGate(reflection: WeeklyReflection | null, api?: SubscriptionApi): ReflectionGate {
  const sub = useSubscription(api);
  const key = reflection ? reflectionKey(reflection) : null;
  const plus = sub.entitlements.has('unlimitedReflections');
  let access: ReflectionGate['access'] = 'loading';
  if (sub.loaded && key) access = reflectionAccess(sub.entitlements, sub.usage, key);
  return {
    access,
    quota: plus ? null : sub.reflections,
    key,
    record: () => {
      if (key && sub.loaded && !plus) void sub.actions.recordReflection(key);
    },
  };
}

/** Allowance line for the reflection card on the free tier; nothing on MindBridge+. */
export function reflectionNote(gate: ReflectionGate): string | undefined {
  if (!gate.quota || gate.access === 'loading') return undefined;
  if (gate.access === 'limit') return 'Free limit reached. See MindBridge+';
  const { remaining, limit } = gate.quota;
  // Reopening a reflection already counted costs nothing, so say so plainly.
  return `${remaining} of ${limit} free reflections left this week`;
}
