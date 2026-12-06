import type { KeyValueStore } from '@/services/storage/keyValueStore';

import { accountKey, addDays, PURGE_DAYS, RECOVERY_DAYS, type AccountService, type DeletionRequest } from './types';

const KEY = 'mindbridge.account.deletions.v1';

type Held = DeletionRequest & { snapshot: Record<string, unknown> };
type Records = Record<string, Held>;

/**
 * Stand-in for the backend. Holds deletion requests and a copy of the data
 * on this phone, under a key that "clear my data" leaves alone, so the
 * 14-day recovery can be tried end to end without a server.
 */
export function createMockAccountService(store: KeyValueStore, now: () => Date = () => new Date()): AccountService {
  const read = async () => (await store.get<Records>(KEY)) ?? {};
  const write = (r: Records) => store.set(KEY, r);

  // Drop anything past its recovery window, as the backend's purge job would.
  const prune = async () => {
    const records = await read();
    const t = now().getTime();
    let changed = false;
    for (const [k, r] of Object.entries(records)) {
      if (!r.recoverUntil || new Date(r.recoverUntil).getTime() <= t) {
        delete records[k];
        changed = true;
      }
    }
    if (changed) await write(records);
    return records;
  };

  return {
    async requestDeletion(user, snapshot) {
      const requestedAt = now().toISOString();
      const request: DeletionRequest = {
        requestedAt,
        // Nobody can sign back in to an anonymous account, so there is nothing to hold.
        recoverUntil: user.isAnonymous ? null : addDays(requestedAt, RECOVERY_DAYS),
        purgeBy: addDays(requestedAt, PURGE_DAYS),
      };
      if (request.recoverUntil) {
        const records = await prune();
        records[accountKey(user)] = { ...request, snapshot };
        await write(records);
      }
      return request;
    },

    async findPendingDeletion(user) {
      const held = (await prune())[accountKey(user)];
      if (!held) return null;
      const { snapshot: _s, ...request } = held;
      return request;
    },

    async restore(user) {
      const records = await prune();
      const held = records[accountKey(user)];
      if (!held) throw new Error('No deletion to cancel');
      delete records[accountKey(user)];
      await write(records);
      return held.snapshot;
    },
  };
}
