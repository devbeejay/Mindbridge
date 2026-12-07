import type { SyncItem, SyncRemote } from './types';

export type MockRemote = SyncRemote & {
  /** Everything the "server" has stored, by key. */
  received(): Map<string, SyncItem>;
  /** Make the next n requests fail, to try retries. */
  failNext(n: number): void;
};

/**
 * Stand-in server until the backend exists: waits a moment like a real
 * request, then stores items in memory. Swap for an HTTP client in index.ts.
 */
export function createMockRemote({ latencyMs = 700 }: { latencyMs?: number } = {}): MockRemote {
  const stored = new Map<string, SyncItem>();
  let failures = 0;
  return {
    async push(items) {
      if (latencyMs > 0) await new Promise((r) => setTimeout(r, latencyMs));
      if (failures > 0) {
        failures -= 1;
        throw new Error('Mock remote: request failed');
      }
      items.forEach((i) => stored.set(i.key, i));
      return { accepted: items.map((i) => i.key) };
    },
    received: () => new Map(stored),
    failNext(n) {
      failures = n;
    },
  };
}
