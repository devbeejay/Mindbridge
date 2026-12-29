import type { ConsentPurpose } from './OnboardingContext';
import { storageClaims } from './storageClaims';

export type Purpose = {
  key: ConsentPurpose;
  title: string;
  body: string;
  /** Required purposes use a checkbox and must be ticked to continue. */
  required: boolean;
};

/** NDPA purposes of processing, shared by set-up (Flow 1) and Profile (Flow 8). */
export const consentPurposes: Purpose[] = [
  { key: 'termsAndPrivacy', title: 'Terms and Privacy Policy', body: 'Required to create your account', required: true },
  {
    key: 'storeEntries',
    title: 'Store my check-ins and journal',
    // Only what is built: encryption on the phone (not in a browser). Add where the
    // server copy is kept ("Kept in Nigeria") once the hosting region is decided (PRD v1.2).
    body: storageClaims().consent,
    required: true,
  },
  {
    key: 'usageAnalytics',
    title: 'Share anonymous usage data',
    body: 'Helps us improve. No names or journal text',
    required: false,
  },
  { key: 'reminders', title: 'Reminders and nudges', body: 'Gentle prompts. Change them any time in Profile', required: false },
];
