/**
 * MindBridge+ plans, prices, free limits and payment methods: the one place
 * to change them.
 *
 * PLACEHOLDERS. Price, plans and the free tier are an open decision (PRD v1.2
 * section 10): PRD v1.1 said ₦2,500 a month, the Figma designs show ₦3,500 a
 * month and ₦29,900 a year. The values below follow Figma only so the screens
 * have something to show. While `pricingStatus` is 'placeholder' the paywall
 * says so on screen, so these numbers can't ship by accident.
 *
 * Store billing vs Paystack is also open (section 10). Nothing here assumes
 * either: the screens talk to a PaymentProvider (src/services/payments).
 */

export const pricingStatus: 'placeholder' | 'final' = 'placeholder';

export type PlanId = 'plus-yearly' | 'plus-monthly' | 'plus-student-monthly';
export type BillingInterval = 'month' | 'year';

export type Plan = {
  id: PlanId;
  /** Short name on the plan card ("Yearly"). */
  name: string;
  interval: BillingInterval;
  /** Price per interval in kobo (₦1 = 100 kobo), so sums stay whole numbers. */
  priceKobo: number;
  /** Free days before the first charge. Card only: see trialMethods. */
  trialDays: number;
  /** Needs a verified school email (Student plan). */
  studentOnly?: boolean;
  /** Line under the plan name when there is no computed one. */
  note?: string;
};

/** Placeholder prices from Figma Flow 7 (Paywall, 350:839). */
export const plans: Plan[] = [
  { id: 'plus-yearly', name: 'Yearly', interval: 'year', priceKobo: 29_900_00, trialDays: 7 },
  { id: 'plus-monthly', name: 'Monthly', interval: 'month', priceKobo: 3_500_00, trialDays: 0, note: 'Cancel any time' },
  {
    id: 'plus-student-monthly',
    name: 'Student plan',
    interval: 'month',
    priceKobo: 1_750_00,
    trialDays: 0,
    studentOnly: true,
    note: '50% off with your school email',
  },
];

export const defaultPlanId: PlanId = 'plus-yearly';

/** School email endings the mock student check accepts (placeholder rule). */
export const studentEmailDomains = ['.edu.ng', '.edu', '.ac.uk', 'student.'];

/**
 * Free tier limits (placeholders, open decision). Figma's "Free limit
 * reached" shows 3 reflections a week, resetting on Monday.
 */
export const freeLimits = {
  reflectionsPerWeek: 3,
  /** Longest mood trend on the free tier, in days. */
  trendDays: 7,
} as const;

/**
 * What MindBridge+ adds, in Phase 1 only. Figma also sells "early burnout
 * alerts" and the "full recovery library"; both are Phase 2 (PRD v1.2), so
 * they are left out here.
 */
export const plusBenefits = ['Unlimited reflections', '30 and 90-day mood trends', 'Full CBT exercise library'];

/** Always free (PRD v1.2 Freemium tier). Crisis support is never behind the paywall. */
export const alwaysFree = [
  'Daily check-ins and journal',
  'Breathing and grounding exercises',
  '7-day mood trends',
  'Need help now and your safety plan',
];

/** Free vs MindBridge+ table on the paywall. */
export const comparison: { label: string; free: boolean; plus: boolean }[] = [
  { label: 'Daily check-in and journal', free: true, plus: true },
  { label: 'Breathing and grounding', free: true, plus: true },
  { label: '7-day trends', free: true, plus: true },
  { label: 'Crisis support', free: true, plus: true },
  { label: '30 and 90-day trends', free: false, plus: true },
  { label: 'Unlimited reflections', free: false, plus: true },
  { label: 'Full CBT exercise library', free: false, plus: true },
];

export type PaymentMethodId = 'card' | 'bank_transfer' | 'ussd' | 'mobile_money';
export type PaymentGateway = 'paystack' | 'flutterwave';

export type PaymentMethodConfig = {
  id: PaymentMethodId;
  label: string;
  gateway: PaymentGateway;
  /** Hidden when false. */
  enabled: boolean;
};

/**
 * Methods offered at checkout. Figma shows mobile money via Flutterwave, but
 * PRD v1.2 puts Flutterwave in Phase 2, so it is switched off for now.
 */
export const paymentMethods: PaymentMethodConfig[] = [
  { id: 'card', label: 'Card', gateway: 'paystack', enabled: true },
  { id: 'bank_transfer', label: 'Bank transfer', gateway: 'paystack', enabled: true },
  { id: 'ussd', label: 'USSD', gateway: 'paystack', enabled: true },
  { id: 'mobile_money', label: 'Mobile money', gateway: 'flutterwave', enabled: false },
];

/**
 * Only cards renew by themselves, so only cards get the free trial. Bank
 * transfer and USSD pay for one period at a time.
 */
export const trialMethods: PaymentMethodId[] = ['card'];

/** How long a bank transfer or USSD reference stays open (Figma: 30 minutes). */
export const pendingPaymentMinutes = 30;

/** Placeholders until the real addresses exist. */
export const supportEmail = 'support@mindbridge.example';
export const legalLinks = {
  terms: 'https://mindbridge.example/terms',
  privacy: 'https://mindbridge.example/privacy',
};
