import { pendingPaymentMinutes, type PaymentMethodId } from '@/config/subscription';
import { planById } from '@/features/subscription/format';

import type {
  CheckoutRequest,
  CheckoutResult,
  FailureReason,
  PaymentProvider,
  PendingCheckResult,
  PendingPayment,
  RestoreResult,
  Subscription,
} from './types';

/**
 * What the mock does next. Previews and tests set these; a real gateway
 * decides for itself.
 */
export type MockOutcomes = {
  /** Card checkout. */
  card: 'approve' | FailureReason;
  /** Bank transfer and USSD: when the money "arrives". */
  transfer: 'confirmOnCheck' | 'neverArrives' | 'expireFast';
  restore: 'found' | 'none' | 'network';
};

export const defaultMockOutcomes: MockOutcomes = { card: 'approve', transfer: 'confirmOnCheck', restore: 'none' };

type Options = {
  now?: () => Date;
  /** Simulated gateway delay in ms. */
  latency?: number;
  outcomes?: Partial<MockOutcomes>;
};

const DAY = 24 * 60 * 60 * 1000;

function addInterval(from: Date, interval: 'month' | 'year'): Date {
  const d = new Date(from);
  if (interval === 'year') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

export type MockPaymentProvider = PaymentProvider & {
  outcomes: MockOutcomes;
  setOutcomes(next: Partial<MockOutcomes>): void;
};

/** In-memory stand-in for Paystack. No network, no keys, no money. */
export function createMockPaymentProvider({ now = () => new Date(), latency = 600, outcomes }: Options = {}): MockPaymentProvider {
  const wait = () => new Promise<void>((r) => (latency > 0 ? setTimeout(r, latency) : r()));
  let refCounter = 48213;
  /** The last subscription made, so "restore" has something to find. */
  let lastSubscription: Subscription | null = null;

  const subscribe = (planId: Subscription['planId'], method: PaymentMethodId, withTrial: boolean): Subscription => {
    const plan = planById(planId);
    const start = now();
    const trial = withTrial && plan.trialDays > 0;
    const trialEnds = trial ? new Date(start.getTime() + plan.trialDays * DAY) : null;
    const sub: Subscription = {
      id: `mock-sub-${start.getTime()}`,
      planId,
      source: 'mock',
      method,
      cardLast4: method === 'card' ? '4242' : undefined,
      startedAt: start.toISOString(),
      trialEndsAt: trialEnds?.toISOString(),
      currentPeriodEndsAt: (trialEnds ?? addInterval(start, plan.interval)).toISOString(),
      autoRenews: method === 'card',
    };
    lastSubscription = sub;
    return sub;
  };

  const provider: MockPaymentProvider = {
    id: 'mock',
    outcomes: { ...defaultMockOutcomes, ...outcomes },
    setOutcomes(next) {
      provider.outcomes = { ...provider.outcomes, ...next };
    },

    async checkout({ planId, method, withTrial }: CheckoutRequest): Promise<CheckoutResult> {
      await wait();
      if (method === 'bank_transfer' || method === 'ussd') {
        const plan = planById(planId);
        const created = now();
        const minutes = provider.outcomes.transfer === 'expireFast' ? 0.25 : pendingPaymentMinutes;
        const payment: PendingPayment = {
          reference: `MB-${refCounter++}`,
          planId,
          method,
          amountKobo: plan.priceKobo,
          createdAt: created.toISOString(),
          expiresAt: new Date(created.getTime() + minutes * 60_000).toISOString(),
          ...(method === 'bank_transfer'
            ? { bankAccount: { bankName: 'Test Bank (mock)', accountNumber: '0123456789', accountName: 'MindBridge Checkout' } }
            : { ussdCode: '*000*000*48213#' }),
        };
        return { status: 'pending', payment };
      }
      if (provider.outcomes.card !== 'approve') return { status: 'failed', reason: provider.outcomes.card };
      return { status: 'succeeded', subscription: subscribe(planId, method, withTrial) };
    },

    async checkPending(payment: PendingPayment): Promise<PendingCheckResult> {
      await wait();
      if (now().getTime() >= new Date(payment.expiresAt).getTime()) return { status: 'expired' };
      if (provider.outcomes.transfer === 'confirmOnCheck') {
        return { status: 'succeeded', subscription: subscribe(payment.planId, payment.method, false) };
      }
      return { status: 'pending' };
    },

    async restore(): Promise<RestoreResult> {
      await wait();
      switch (provider.outcomes.restore) {
        case 'network':
          return { status: 'failed', reason: 'network' };
        case 'found':
          return { status: 'restored', subscription: lastSubscription ?? subscribe('plus-yearly', 'card', false) };
        default:
          return { status: 'none' };
      }
    },

    async cancel(subscription) {
      await wait();
      return { ...subscription, autoRenews: false, cancelledAt: now().toISOString() };
    },

    async resume(subscription) {
      await wait();
      return { ...subscription, autoRenews: true, cancelledAt: undefined };
    },
  };
  return provider;
}
