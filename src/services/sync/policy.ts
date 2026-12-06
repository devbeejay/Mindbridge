import type { Connectivity, SyncSettings } from './types';

/** May an automatic sync run on this connection? */
export function canAutoSync(c: Connectivity, s: SyncSettings) {
  if (!c.online) return false;
  if (!s.wifiOnly) return true;
  // Wired and unknown connections are treated like Wi-Fi; only mobile data waits.
  return c.type !== 'cellular';
}

/** Wait before retry n (1-based): 5 s, 15 s, 1 min, then every 5 min. */
export function retryDelayMs(attempt: number) {
  return [5_000, 15_000, 60_000][attempt - 1] ?? 300_000;
}

/** Items sent per request. Low-data mode sends smaller batches. */
export function batchSize(s: SyncSettings) {
  return s.lowData ? 5 : 25;
}
