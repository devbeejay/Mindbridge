import type { KeyValueStore } from './keyValueStore';

/** Every key the app saves starts with this, so export and deletion can find them all. */
export const APP_KEY_PREFIX = 'mindbridge.';

/**
 * Keys that belong to this phone rather than to the person: display settings
 * and the account service's own records. Export leaves them out and clearing
 * "my data" keeps them.
 */
export const DEVICE_KEYS = new Set(['mindbridge.themePreference']);
export const DEVICE_KEY_PREFIXES = ['mindbridge.account.'];

export function isPersonalKey(key: string) {
  return (
    key.startsWith(APP_KEY_PREFIX) && !DEVICE_KEYS.has(key) && !DEVICE_KEY_PREFIXES.some((p) => key.startsWith(p))
  );
}

async function personalKeys(store: KeyValueStore) {
  if (!store.keys) throw new Error('This store cannot list its keys');
  return (await store.keys()).filter(isPersonalKey).sort();
}

/** Everything personal saved on this phone, by key. */
export async function readPersonalData(store: KeyValueStore): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const key of await personalKeys(store)) {
    const value = await store.get(key);
    if (value !== null) out[key] = value;
  }
  return out;
}

/** Writes a snapshot back (account restore). */
export async function writePersonalData(store: KeyValueStore, data: Record<string, unknown>) {
  for (const [key, value] of Object.entries(data)) {
    if (isPersonalKey(key)) await store.set(key, value);
  }
  notifyLocalDataChanged();
}

/** Removes everything personal from this phone. Display settings stay. */
export async function clearPersonalData(store: KeyValueStore) {
  for (const key of await personalKeys(store)) await store.remove(key);
  notifyLocalDataChanged();
}

type Listener = () => void;
const listeners = new Set<Listener>();

/**
 * Providers that keep saved data in memory (check-ins, journal, onboarding)
 * listen here and read again after a wipe or a restore.
 */
export function onLocalDataChanged(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyLocalDataChanged() {
  listeners.forEach((l) => l());
}
