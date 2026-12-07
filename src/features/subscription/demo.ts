import { useEffect } from 'react';

import { freeLimits } from '@/config/subscription';
import { weekStartOf } from '@/services/entitlements';
import { isMockPayments, paymentProvider, type MockPaymentProvider, type Subscription } from '@/services/payments';

import { subscriptionState } from './subscriptionState';

/**
 * Preview states, opened with ?demo=… on the upgrade routes. Only while the
 * mock payment provider is in use, so a real build can't be put in a fake
 * state from a link.
 */
export type SubscriptionDemo = 'free' | 'limit' | 'trial' | 'active' | 'transfer' | 'cancelled' | 'pending' | 'expired';

const DAY = 86_400_000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();

const sub = (patch: Partial<Subscription>): Subscription => ({
  id: 'demo-sub',
  planId: 'plus-yearly',
  source: 'mock',
  method: 'card',
  cardLast4: '4242',
  startedAt: iso(-3),
  currentPeriodEndsAt: iso(4),
  autoRenews: true,
  ...patch,
});

const pending = (minutesLeft: number) => ({
  reference: 'MB-48213',
  planId: 'plus-yearly' as const,
  method: 'bank_transfer' as const,
  amountKobo: 29_900_00,
  createdAt: new Date(Date.now() - (30 - minutesLeft) * 60_000).toISOString(),
  expiresAt: new Date(Date.now() + minutesLeft * 60_000).toISOString(),
  bankAccount: { bankName: 'Test Bank (mock)', accountNumber: '0123456789', accountName: 'MindBridge Checkout' },
});

export function applySubscriptionDemo(demo: SubscriptionDemo) {
  const usage = { weekStart: weekStartOf(new Date()), reflections: 0 };
  switch (demo) {
    case 'free':
      return subscriptionState.replace({ usage });
    case 'limit':
      return subscriptionState.replace({ usage: { ...usage, reflections: freeLimits.reflectionsPerWeek } });
    case 'trial':
      return subscriptionState.replace({ subscription: sub({ trialEndsAt: iso(4) }) });
    case 'active':
      return subscriptionState.replace({ subscription: sub({ planId: 'plus-monthly', startedAt: iso(-12), currentPeriodEndsAt: iso(18) }) });
    case 'transfer':
      return subscriptionState.replace({
        subscription: sub({ method: 'bank_transfer', cardLast4: undefined, autoRenews: false, currentPeriodEndsAt: iso(340) }),
      });
    case 'cancelled':
      return subscriptionState.replace({ subscription: sub({ planId: 'plus-monthly', autoRenews: false, cancelledAt: iso(-1), currentPeriodEndsAt: iso(9) }) });
    case 'pending':
      return subscriptionState.replace({ pending: pending(29.7) });
    case 'expired':
      return subscriptionState.replace({ pending: pending(0) });
  }
}

const DEMOS: SubscriptionDemo[] = ['free', 'limit', 'trial', 'active', 'transfer', 'cancelled', 'pending', 'expired'];

/** Applies ?demo= once when a screen opens. */
export function useSubscriptionDemo(demo: string | string[] | undefined) {
  const value = typeof demo === 'string' ? demo : undefined;
  useEffect(() => {
    if (isMockPayments && value && (DEMOS as string[]).includes(value)) void applySubscriptionDemo(value as SubscriptionDemo);
  }, [value]);
}

export const mockProvider = isMockPayments ? (paymentProvider as MockPaymentProvider) : null;
