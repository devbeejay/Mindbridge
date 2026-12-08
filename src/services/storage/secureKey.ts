import * as SecureStore from 'expo-secure-store';
import { getRandomBytes } from 'expo-crypto';

import type { KeyProvider } from './encryptedStore';

/** SecureStore keys allow letters, digits, ".", "-" and "_". */
const DATA_KEY_NAME = 'mindbridge.dataKey.v1';
const KEY_BYTES = 32;

const OPTIONS: SecureStore.SecureStoreOptions = {
  // Readable after the first unlock since boot (so reminders work in the
  // background), never synced to iCloud or moved to another phone.
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string) {
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('Saved data key is malformed');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

let pending: Promise<Uint8Array> | null = null;

async function loadOrCreate() {
  const saved = await SecureStore.getItemAsync(DATA_KEY_NAME, OPTIONS);
  if (saved != null) return fromHex(saved);
  // Only when there is truly no key yet. A failed read throws above, so we
  // never replace a key that exists but could not be read this time.
  const key = getRandomBytes(KEY_BYTES);
  await SecureStore.setItemAsync(DATA_KEY_NAME, toHex(key), OPTIONS);
  return key;
}

/** The phone's data key, held in the Android Keystore / iOS Keychain. */
export const secureKeyProvider: KeyProvider = {
  getKey() {
    if (!pending) {
      pending = loadOrCreate().catch((error) => {
        pending = null; // Try again next time.
        throw error;
      });
    }
    return pending;
  },
};

/** Tests only. */
export function resetSecureKeyCacheForTests() {
  pending = null;
}
