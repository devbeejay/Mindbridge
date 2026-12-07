import type { Usage } from '@/services/entitlements';
import type { KeyValueStore } from '@/services/storage/keyValueStore';

import type { PendingPayment, Subscription } from './types';

/** Everything about MindBridge+ that is kept on the device. */
export type SubscriptionSnapshot = {
  subscription: Subscription | null;
  pending: PendingPayment | null;
  /** Free tier use this week (see services/entitlements). */
  usage: Usage | null;
  /** School email that passed the student check. */
  studentEmail: string | null;
};

export const emptySnapshot: SubscriptionSnapshot = { subscription: null, pending: null, usage: null, studentEmail: null };

export interface SubscriptionStore {
  load(): Promise<SubscriptionSnapshot>;
  save(snapshot: SubscriptionSnapshot): Promise<void>;
  /** Account deletion (Flow 8). */
  clear(): Promise<void>;
}

const KEY = 'mindbridge.subscription.v1';

/**
 * Offline-first: the last known subscription is saved on the device, so
 * MindBridge+ keeps working without a connection. The gateway (or store) stays
 * the source of truth once a real provider is in place.
 */
export function createLocalSubscriptionStore(kv: KeyValueStore): SubscriptionStore {
  return {
    async load() {
      const saved = await kv.get<Partial<SubscriptionSnapshot>>(KEY);
      return { ...emptySnapshot, ...saved };
    },
    save: (snapshot) => kv.set(KEY, snapshot),
    clear: () => kv.remove(KEY),
  };
}
