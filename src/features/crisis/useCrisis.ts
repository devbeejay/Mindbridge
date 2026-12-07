import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { crisisStore, emptySafetyPlan, type CrisisStore, type SafetyPlan, type TrustedContact } from '@/services/crisis';
import { onLocalDataChanged } from '@/services/storage/localData';

/**
 * Shared crisis data for every screen (Need help, trusted contact, safety
 * plan, journal check-in) without a provider in the root layout. Loads once
 * from the device, then every change is saved straight away.
 */
type State = {
  status: 'loading' | 'ready' | 'error';
  contact: TrustedContact | null;
  plan: SafetyPlan;
};

let store: CrisisStore = crisisStore;
let state: State = { status: 'loading', contact: null, plan: emptySafetyPlan() };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function load() {
  if (!loading) {
    loading = Promise.all([store.getTrustedContact(), store.getSafetyPlan()])
      .then(([contact, plan]) => set({ status: 'ready', contact, plan }))
      .catch(() => set({ status: 'error' }));
  }
  return loading;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// Flow 8 wipes and restores saved data: forget what was loaded and read again.
onLocalDataChanged(() => {
  loading = null;
  set({ status: 'loading', contact: null, plan: emptySafetyPlan() });
  void load();
});

/** Tests and previews: use another store and forget what was loaded. */
export function resetCrisisState(next: CrisisStore = crisisStore) {
  store = next;
  loading = null;
  state = { status: 'loading', contact: null, plan: emptySafetyPlan() };
  listeners.forEach((l) => l());
}

export function useCrisis() {
  const snap = useSyncExternalStore(subscribe, () => state, () => state);
  useEffect(() => {
    load();
  }, []);

  const saveContact = useCallback(async (c: Omit<TrustedContact, 'updatedAt'>) => {
    const contact = { ...c, updatedAt: new Date().toISOString() };
    await store.saveTrustedContact(contact);
    set({ contact });
    return contact;
  }, []);

  const removeContact = useCallback(async () => {
    await store.removeTrustedContact();
    set({ contact: null });
  }, []);

  const savePlan = useCallback(async (plan: SafetyPlan) => {
    const next = { ...plan, updatedAt: new Date().toISOString() };
    set({ plan: next }); // show at once; storage is local and fast
    await store.saveSafetyPlan(next);
  }, []);

  const retry = useCallback(() => {
    loading = null;
    set({ status: 'loading' });
    load();
  }, []);

  return { ...snap, saveContact, removeContact, savePlan, retry };
}

/** How many items the plan holds across all sections. */
export function planItemCount(plan: SafetyPlan) {
  return plan.warningSigns.length + plan.coping.length + plan.peoplePlaces.length + plan.professionals.length + plan.makingSafe.length;
}
