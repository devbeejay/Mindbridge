import { freeLimits } from '@/config/subscription';
import type { Subscription } from '@/services/payments/types';

/**
 * What a person can use. Kept deliberately small: the insights flow has its
 * own entitlement interface in progress, and the two need to be reconciled
 * into one before merge.
 */
export type Feature = 'unlimitedReflections' | 'longTrends' | 'fullExerciseLibrary';

export type Tier = 'free' | 'plus';

export type Entitlements = {
  tier: Tier;
  /** When MindBridge+ ends (or renews), if on it. */
  plusUntil: string | null;
  inTrial: boolean;
  has(feature: Feature): boolean;
};

const PLUS_FEATURES: Feature[] = ['unlimitedReflections', 'longTrends', 'fullExerciseLibrary'];

/** True while the subscription still gives MindBridge+ (also after cancelling, until the period ends). */
export function isPlusActive(sub: Subscription | null, now: Date = new Date()): boolean {
  return !!sub && new Date(sub.currentPeriodEndsAt).getTime() > now.getTime();
}

export function entitlementsFor(sub: Subscription | null, now: Date = new Date()): Entitlements {
  const plus = isPlusActive(sub, now);
  return {
    tier: plus ? 'plus' : 'free',
    plusUntil: plus ? sub!.currentPeriodEndsAt : null,
    inTrial: plus && !!sub!.trialEndsAt && new Date(sub!.trialEndsAt).getTime() > now.getTime(),
    has: (feature) => plus && PLUS_FEATURES.includes(feature),
  };
}

/* ----------------------------- Free tier quota ---------------------------- */

export type Usage = { weekStart: string; reflections: number };

export type Quota = { used: number; limit: number; remaining: number; resetsAt: string };

/** Monday 00:00 local time of the week containing `d`, as YYYY-MM-DD. */
export function weekStartOf(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const back = (x.getDay() + 6) % 7; // Monday = 0
  x.setDate(x.getDate() - back);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

function nextMonday(d: Date): Date {
  const [y, m, day] = weekStartOf(d).split('-').map(Number);
  return new Date(y, m - 1, day + 7);
}

/** This week's usage; last week's count resets to zero on Monday. */
export function currentUsage(usage: Usage | null, now: Date = new Date()): Usage {
  const week = weekStartOf(now);
  return usage && usage.weekStart === week ? usage : { weekStart: week, reflections: 0 };
}

export function reflectionQuota(usage: Usage | null, now: Date = new Date()): Quota {
  const used = currentUsage(usage, now).reflections;
  const limit = freeLimits.reflectionsPerWeek;
  return { used, limit, remaining: Math.max(0, limit - used), resetsAt: nextMonday(now).toISOString() };
}

/** Can this person start another reflection right now? */
export function canReflect(ent: Entitlements, usage: Usage | null, now: Date = new Date()): boolean {
  return ent.has('unlimitedReflections') || reflectionQuota(usage, now).remaining > 0;
}
