import { useSyncExternalStore } from 'react';

/**
 * After MindBridge hands a number to the dialler, the user comes back to the
 * app. No app can see whether the call connected, so the Need help screen
 * asks ("Did your call connect?") and offers no-signal help if it didn't.
 */
let pending: string | null = null;
const listeners = new Set<() => void>();

export function markCallStarted(lineId: string) {
  pending = lineId;
  listeners.forEach((l) => l());
}

export function clearCallFollowUp() {
  pending = null;
  listeners.forEach((l) => l());
}

/** The line last handed to the dialler, until the user answers the follow-up. */
export function useCallFollowUp(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pending,
    () => pending,
  );
}
