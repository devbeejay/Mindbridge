import { createMockPaymentProvider } from './mockPaymentProvider';

export * from './types';
export { createMockPaymentProvider, defaultMockOutcomes, type MockOutcomes, type MockPaymentProvider } from './mockPaymentProvider';
export { createLocalSubscriptionStore, type SubscriptionStore, type SubscriptionSnapshot } from './subscriptionStore';

/**
 * Swap point: the app's payment provider. Only the mock exists for now; no
 * payment SDK or key is in the app. Replace this with the Paystack or store
 * billing provider once that decision is made (PRD v1.2 section 10).
 */
export const paymentProvider = createMockPaymentProvider();

/** True while the mock is in use, so screens can show its test controls. */
export const isMockPayments = paymentProvider.id === 'mock';
