import { useSyncExternalStore } from 'react';

import { studentEmailDomains, type PlanId } from '@/config/subscription';
import { currentUsage, entitlementsFor, recordReflectionUse, reflectionQuota, type Entitlements, type Quota } from '@/services/entitlements';
import {
  createLocalSubscriptionStore,
  paymentProvider as defaultProvider,
  type CheckoutRequest,
  type CheckoutResult,
  type PaymentProvider,
  type PendingCheckResult,
  type RestoreResult,
  type SubscriptionSnapshot,
  type SubscriptionStore,
} from '@/services/payments';
import { emptySnapshot } from '@/services/payments/subscriptionStore';
import { deviceStore } from '@/services/storage/keyValueStore';
import { onLocalDataChanged } from '@/services/storage/localData';

/**
 * MindBridge+ state for the whole app, kept outside React so it needs no
 * provider in the root layout. Screens read it with useSubscription().
 */
export type SubscriptionState = SubscriptionSnapshot & { loaded: boolean };

export function createSubscriptionState(store: SubscriptionStore, provider: PaymentProvider, now: () => Date = () => new Date()) {
  let state: SubscriptionState = { ...emptySnapshot, loaded: false };
  const listeners = new Set<() => void>();
  let loading: Promise<void> | null = null;

  const emit = () => listeners.forEach((l) => l());
  const set = async (patch: Partial<SubscriptionSnapshot>) => {
    state = { ...state, ...patch };
    emit();
    const { loaded: _loaded, ...snapshot } = state;
    await store.save(snapshot).catch(() => undefined); // Kept in memory if the device store fails.
  };

  const api = {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      void api.load();
      return () => listeners.delete(listener);
    },
    load() {
      loading ??= store
        .load()
        .catch(() => emptySnapshot)
        .then((saved) => {
          state = { ...state, ...saved, loaded: true };
          emit();
        });
      return loading;
    },
    /** Read the device again, after a data wipe or an account restore. */
    reload() {
      loading = null;
      state = { ...emptySnapshot, loaded: false };
      emit();
      return api.load();
    },

    async checkout(request: CheckoutRequest): Promise<CheckoutResult> {
      const result = await provider.checkout(request);
      if (result.status === 'succeeded') await set({ subscription: result.subscription, pending: null });
      if (result.status === 'pending') await set({ pending: result.payment });
      return result;
    },
    async checkPending(): Promise<PendingCheckResult> {
      if (!state.pending) return { status: 'expired' };
      const result = await provider.checkPending(state.pending);
      if (result.status === 'succeeded') await set({ subscription: result.subscription, pending: null });
      return result;
    },
    clearPending: () => set({ pending: null }),
    async restore(): Promise<RestoreResult> {
      const result = await provider.restore();
      if (result.status === 'restored') await set({ subscription: result.subscription });
      return result;
    },
    async cancel() {
      if (!state.subscription) return;
      await set({ subscription: await provider.cancel(state.subscription) });
    },
    async resume() {
      if (!state.subscription) return;
      await set({ subscription: await provider.resume(state.subscription) });
    },
    /**
     * Count a reflection against the free weekly limit. Free tier only, and
     * the same reflection (by reflectionKey) counts once a week.
     */
    recordReflection(key: string) {
      if (entitlementsFor(state.subscription, now()).has('unlimitedReflections')) return Promise.resolve();
      const before = currentUsage(state.usage, now()).reflections;
      const next = recordReflectionUse(state.usage, key, now());
      return next.reflections === before ? Promise.resolve() : set({ usage: next });
    },
    /** Placeholder student check: the email ends in a school domain. A real check sends a code. */
    async verifyStudent(email: string): Promise<boolean> {
      const e = email.trim().toLowerCase();
      const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && studentEmailDomains.some((d) => (d.endsWith('.') ? e.split('@')[1]?.startsWith(d) : e.endsWith(d)));
      if (ok) await set({ studentEmail: e });
      return ok;
    },
    /** Previews and tests only. */
    replace: (snapshot: Partial<SubscriptionSnapshot>) => set({ ...emptySnapshot, ...snapshot }),
  };
  return api;
}

export type SubscriptionApi = ReturnType<typeof createSubscriptionState>;

export const subscriptionState = createSubscriptionState(createLocalSubscriptionStore(deviceStore), defaultProvider);

// Flow 8 wipes and restores saved data; read it again so the plan matches.
onLocalDataChanged(() => void subscriptionState.reload());

export type SubscriptionView = SubscriptionState & {
  entitlements: Entitlements;
  reflections: Quota;
  /** Student plan can be picked. */
  studentVerified: boolean;
  actions: SubscriptionApi;
};

/** MindBridge+ state, entitlements and free quota for screens. */
export function useSubscription(api: SubscriptionApi = subscriptionState): SubscriptionView {
  const state = useSyncExternalStore(api.subscribe, api.getState, api.getState);
  const now = new Date();
  return {
    ...state,
    entitlements: entitlementsFor(state.subscription, now),
    reflections: reflectionQuota(state.usage, now),
    studentVerified: !!state.studentEmail,
    actions: api,
  };
}

/** Plan picked on the paywall, carried to checkout in the route. */
export const isPlanId = (v: unknown): v is PlanId => v === 'plus-yearly' || v === 'plus-monthly' || v === 'plus-student-monthly';
