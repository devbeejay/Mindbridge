import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { accountKey } from '@/services/account/types';
import { authService, type AuthUser } from '@/services/auth';
import type { GuardianRequest } from '@/services/consent/guardianConsent';
import { deviceStore, type KeyValueStore } from '@/services/storage/keyValueStore';
import { onLocalDataChanged } from '@/services/storage/localData';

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
  /** Where the choice was made: first set-up or a later change in Profile. */
  source?: 'onboarding' | 'settings';
};

/** Phase 1 ships in English only. Pidgin and Yoruba come with Phase 2 localisation. */
export type AppLanguage = 'en';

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
  /** Earlier consent records, newest first, so changes can be shown (NDPA). */
  consentHistory: ConsentRecord[];
  language: AppLanguage;
  /**
   * What the person asked to be called, and whose name it is. On a shared
   * phone the next person to sign in must not see it.
   */
  profileName: { owner: string; name: string } | null;
};

/** Longest name kept, in characters. */
export const MAX_NAME_LENGTH = 40;

/** Saved on the device so set-up runs once, not on every launch. */
export const ONBOARDING_STORAGE_KEY = 'mindbridge.onboarding.v1';
const MAX_CONSENT_HISTORY = 20;

type OnboardingContextValue = OnboardingState & {
  /** False until the saved state has been read. Wait for it before deciding where to send someone. */
  hydrated: boolean;
  /** 16 to 17 and the guardian has not approved yet. */
  needsGuardianApproval: boolean;
  /** Waiting for a guardian: breathing tools and Need help are open, the rest is not. */
  limitedAccess: boolean;
  recordConsent(purposes: Record<ConsentPurpose, boolean>, source?: ConsentRecord['source']): void;
  setLanguage(language: AppLanguage): void;
  setAgeBand(band: AgeBand): void;
  setGuardianRequest(request: GuardianRequest | null): void;
  setUserType(type: UserType | null): void;
  /** The signed-in person's chosen name, or null. */
  displayName: string | null;
  /** Blank removes the name. */
  setDisplayName(name: string): void;
  complete(): void;
  /** Back to the start of set-up. `keepAnswers` keeps consent and set-up answers (sign-out that keeps data on the phone). */
  reset(options?: { keepAnswers?: boolean }): void;
};

const previewSkip = process.env.EXPO_PUBLIC_PREVIEW_SKIP_ONBOARDING === '1';

/** Preview builds open the main app with a sample signed-in person. */
const PREVIEW_USER: AuthUser = { id: 'preview', method: 'email', isAnonymous: false, email: 'adaeze@example.com', isNewUser: false };

const initial: OnboardingState = {
  user: null,
  consent: null,
  ageBand: null,
  guardianRequest: null,
  userType: null,
  // Design previews of later flows start in the main app (set only in preview builds).
  completed: previewSkip,
  consentHistory: [],
  language: 'en',
  profileName: null,
};

type Saved = Omit<OnboardingState, 'user'> & {
  /**
   * Last signed-in person, shown in Profile. The mock auth forgets its session
   * on restart; a real provider restores its own and wins over this.
   */
  user: AuthUser | null;
};

const fresh = (): OnboardingState => ({
  ...initial,
  user: authService.getCurrentUser() ?? (previewSkip ? PREVIEW_USER : null),
});

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

/**
 * Holds set-up answers and saves them on the device, so set-up runs once.
 * Syncing consent records to the backend comes with the backend.
 */
export function OnboardingProvider({ children, store = deviceStore }: { children: ReactNode; store?: KeyValueStore }) {
  const [state, setState] = useState<OnboardingState>(fresh);
  const [hydrated, setHydrated] = useState(false);
  // Only write after the saved copy has been read, so a slow read never overwrites it.
  const canSave = useRef(false);

  const hydrate = useCallback(() => {
    canSave.current = false;
    return store
      .get<Saved>(ONBOARDING_STORAGE_KEY)
      .catch(() => null)
      .then((saved) => {
        const base = fresh();
        setState(
          saved
            ? { ...base, ...saved, consentHistory: saved.consentHistory ?? [], user: authService.getCurrentUser() ?? saved.user ?? base.user }
            : base,
        );
        canSave.current = true;
        setHydrated(true);
      });
  }, [store]);

  useEffect(() => {
    hydrate();
    // Read again after a wipe (sign-out, deletion) or a restore.
    return onLocalDataChanged(() => {
      hydrate();
    });
  }, [hydrate]);

  useEffect(() => {
    if (!canSave.current) return;
    store.set<Saved>(ONBOARDING_STORAGE_KEY, state).catch(() => {});
  }, [state, store]);

  useEffect(
    () => authService.onAuthStateChanged((user) => setState((s) => ({ ...s, user }))),
    [],
  );

  const recordConsent = useCallback((purposes: Record<ConsentPurpose, boolean>, source: ConsentRecord['source'] = 'onboarding') => {
    setState((s) => ({
      ...s,
      consent: { policyVersion: PRIVACY_POLICY_VERSION, recordedAt: new Date().toISOString(), purposes, source },
      consentHistory: s.consent ? [s.consent, ...s.consentHistory].slice(0, MAX_CONSENT_HISTORY) : s.consentHistory,
    }));
  }, []);
  const setLanguage = useCallback((language: AppLanguage) => setState((s) => ({ ...s, language })), []);
  const setAgeBand = useCallback((ageBand: AgeBand) => setState((s) => ({ ...s, ageBand })), []);
  const setGuardianRequest = useCallback(
    (guardianRequest: GuardianRequest | null) => setState((s) => ({ ...s, guardianRequest })),
    [],
  );
  const setUserType = useCallback((userType: UserType | null) => setState((s) => ({ ...s, userType })), []);
  const setDisplayName = useCallback((name: string) => {
    const clean = name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
    setState((s) => (s.user ? { ...s, profileName: clean ? { owner: accountKey(s.user), name: clean } : null } : s));
  }, []);
  const complete = useCallback(() => setState((s) => ({ ...s, completed: true })), []);
  const reset = useCallback(
    (options?: { keepAnswers?: boolean }) =>
      setState((s) =>
        options?.keepAnswers
          ? { ...s, user: authService.getCurrentUser(), completed: false }
          : { ...initial, completed: false, user: authService.getCurrentUser() },
      ),
    [],
  );

  const value = useMemo<OnboardingContextValue>(
    () => ({
      ...state,
      hydrated,
      needsGuardianApproval: state.ageBand === '16-17' && state.guardianRequest?.status !== 'approved',
      limitedAccess:
        !state.completed && state.ageBand === '16-17' && !!state.guardianRequest && state.guardianRequest.status !== 'approved',
      recordConsent,
      setLanguage,
      setAgeBand,
      setGuardianRequest,
      setUserType,
      displayName: state.user && state.profileName?.owner === accountKey(state.user) ? state.profileName.name : null,
      setDisplayName,
      complete,
      reset,
    }),
    [state, hydrated, recordConsent, setLanguage, setAgeBand, setGuardianRequest, setUserType, setDisplayName, complete, reset],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
