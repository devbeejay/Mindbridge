import type { PaymentMethodId, PlanId } from '@/config/subscription';

/**
 * Where a subscription was bought. Store billing vs Paystack is an open
 * decision (PRD v1.2 section 10), so every source is allowed here.
 */
export type BillingSource = 'mock' | 'paystack' | 'flutterwave' | 'app_store' | 'play_store';

export type Subscription = {
  id: string;
  planId: PlanId;
  source: BillingSource;
  method: PaymentMethodId;
  /** Last four card digits, when paid by card. */
  cardLast4?: string;
  startedAt: string; // ISO
  /** Set while in the free trial. */
  trialEndsAt?: string;
  /** MindBridge+ is on until this time. */
  currentPeriodEndsAt: string;
  /** Card subscriptions renew by themselves; bank transfer and USSD do not. */
  autoRenews: boolean;
  /** The person cancelled: it stays on until currentPeriodEndsAt, then stops. */
  cancelledAt?: string;
};

/** A bank transfer or USSD payment waiting for the money to arrive. */
export type PendingPayment = {
  reference: string;
  planId: PlanId;
  method: Extract<PaymentMethodId, 'bank_transfer' | 'ussd'>;
  amountKobo: number;
  createdAt: string;
  expiresAt: string;
  /** Where to send a bank transfer (from the gateway). */
  bankAccount?: { bankName: string; accountNumber: string; accountName: string };
  /** USSD string to dial. */
  ussdCode?: string;
};

export type FailureReason = 'declined' | 'insufficient_funds' | 'network' | 'cancelled' | 'unknown';

export type CheckoutRequest = {
  planId: PlanId;
  method: PaymentMethodId;
  /** Start with the plan's free trial (card only). */
  withTrial: boolean;
};

export type CheckoutResult =
  | { status: 'succeeded'; subscription: Subscription }
  | { status: 'pending'; payment: PendingPayment }
  | { status: 'failed'; reason: FailureReason };

export type PendingCheckResult =
  | { status: 'succeeded'; subscription: Subscription }
  | { status: 'pending' }
  | { status: 'expired' }
  | { status: 'failed'; reason: FailureReason };

export type RestoreResult =
  | { status: 'restored'; subscription: Subscription }
  | { status: 'none' }
  | { status: 'failed'; reason: FailureReason };

/**
 * The only thing the app knows about payments. A Paystack, Flutterwave or
 * store billing implementation replaces the mock in ./index.ts. No SDK or key
 * lives anywhere else.
 */
export interface PaymentProvider {
  readonly id: BillingSource;
  /** Opens the gateway's checkout and resolves with its outcome. */
  checkout(request: CheckoutRequest): Promise<CheckoutResult>;
  /** Asks the gateway whether a bank transfer or USSD payment has arrived. */
  checkPending(payment: PendingPayment): Promise<PendingCheckResult>;
  /** Finds an earlier purchase for this account or store login. */
  restore(): Promise<RestoreResult>;
  /** Stops renewal. MindBridge+ stays on until the end of the paid period. */
  cancel(subscription: Subscription): Promise<Subscription>;
  /** Turns renewal back on before the period ends. */
  resume(subscription: Subscription): Promise<Subscription>;
}
