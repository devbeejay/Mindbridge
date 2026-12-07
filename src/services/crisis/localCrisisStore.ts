import type { KeyValueStore } from '@/services/storage/keyValueStore';

import { emptySafetyPlan, type CrisisStore, type SafetyPlan, type TrustedContact } from './types';

const CONTACT_KEY = 'mindbridge.crisis.trustedContact.v1';
const PLAN_KEY = 'mindbridge.crisis.safetyPlan.v1';

/**
 * Trusted contact and safety plan, saved on the device only, so both work
 * with no connection. TODO before launch: move to the encrypted store with
 * the journal (only keyValueStore.ts changes).
 */
export function createLocalCrisisStore(kv: KeyValueStore): CrisisStore {
  return {
    getTrustedContact: () => kv.get<TrustedContact>(CONTACT_KEY),
    saveTrustedContact: (c) => kv.set(CONTACT_KEY, c),
    removeTrustedContact: () => kv.remove(CONTACT_KEY),
    async getSafetyPlan() {
      const saved = await kv.get<Partial<SafetyPlan>>(PLAN_KEY);
      return { ...emptySafetyPlan(), ...(saved ?? {}) };
    },
    saveSafetyPlan: (p) => kv.set(PLAN_KEY, p),
    async clear() {
      await kv.remove(CONTACT_KEY);
      await kv.remove(PLAN_KEY);
    },
  };
}
