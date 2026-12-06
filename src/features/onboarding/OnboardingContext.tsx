import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { authService, type AuthUser } from '@/services/auth';
import type { GuardianRequest } from '@/services/consent/guardianConsent';

/** Bump when the privacy policy or the list of purposes changes, so people are asked again. */
export const PRIVACY_POLICY_VERSION = '2026-12-draft';

export type ConsentPurpose = 'termsAndPrivacy' | 'storeEntries' | 'usageAnalytics' | 'reminders';

/**
 * NDPA consent record: one entry per purpose, with the date it was given and
 * the policy version (PRD v1.2, "NDPA consent").
 */
export type ConsentRecord = {
  policyVersion: string;
  recordedAt: string; // ISO date
  purposes: Record<ConsentPurpose, boolean>;
};

export type AgeBand = '16-17' | '18-24' | '25-34' | '35+';
export type UserType = 'student' | 'professional' | 'freelancer';

type OnboardingState = {
  user: AuthUser | null;
  consent: ConsentRecord | null;
  ageBand: AgeBand | null;
  guardianRequest: GuardianRequest | null;
  userType: UserType | null;
  /** Set-up is finished and the main app can open. */
  completed: boolean;
};

type OnboardingContextValue = OnboardingState & {
  /** 16 to 17 and the guardian has not approved yet. */
  needsGuardianApproval: boolean;
  /** Waiting for a guardian: breathing tools and Need help are open, the rest is not. */
  limitedAccess: boolean;
  recordConsent(purposes: Record<ConsentPurpose, boolean>): void;
  setAgeBand(band: AgeBand): void;
  setGuardianRequest(request: GuardianRequest | null): void;
  setUserType(type: UserType | null): void;
  complete(): void;
  reset(): void;
};

const initial: OnboardingState = {
  user: null,
  consent: null,
  ageBand: null,
  guardianRequest: null,
  userType: null,
  // Design previews of later flows start in the main app (set only in preview builds).
  completed: process.env.EXPO_PUBLIC_PREVIEW_SKIP_ONBOARDING === '1',
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

/**
 * Holds set-up answers in memory for now. Saving them on the device (and
 * syncing consent records to the backend) comes with the storage slice.
 */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OnboardingState>({ ...initial, user: authService.getCurrentUser() });

  useEffect(
    () => authService.onAuthStateChanged((user) => setState((s) => ({ ...s, user }))),
    [],
  );

  const recordConsent = useCallback((purposes: Record<ConsentPurpose, boolean>) => {
    setState((s) => ({
      ...s,
      consent: { policyVersion: PRIVACY_POLICY_VERSION, recordedAt: new Date().toISOString(), purposes },
    }));
  }, []);
  const setAgeBand = useCallback((ageBand: AgeBand) => setState((s) => ({ ...s, ageBand })), []);
  const setGuardianRequest = useCallback(
    (guardianRequest: GuardianRequest | null) => setState((s) => ({ ...s, guardianRequest })),
    [],
  );
  const setUserType = useCallback((userType: UserType | null) => setState((s) => ({ ...s, userType })), []);
  const complete = useCallback(() => setState((s) => ({ ...s, completed: true })), []);
  const reset = useCallback(() => setState({ ...initial, user: authService.getCurrentUser() }), []);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      ...state,
      needsGuardianApproval: state.ageBand === '16-17' && state.guardianRequest?.status !== 'approved',
      limitedAccess:
        !state.completed && state.ageBand === '16-17' && !!state.guardianRequest && state.guardianRequest.status !== 'approved',
      recordConsent,
      setAgeBand,
      setGuardianRequest,
      setUserType,
      complete,
      reset,
    }),
    [state, recordConsent, setAgeBand, setGuardianRequest, setUserType, complete, reset],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
