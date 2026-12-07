import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { bytesToUtf8, utf8ToBytes } from '@noble/ciphers/utils.js';

import type { KeyValueStore } from './keyValueStore';

/**
 * Encryption at rest for everything the app saves on the phone.
 *
 * Each value is sealed with XChaCha20-Poly1305 (authenticated encryption,
 * 256-bit key, random 192-bit nonce per write) and saved as
 * `mb1:<base64(nonce + ciphertext + tag)>`. The storage key is used as
 * associated data, so a sealed value copied under another key will not open.
 *
 * The 256-bit data key is made on the phone the first time it is needed and
 * kept by a KeyProvider (the Android Keystore / iOS Keychain via
 * expo-secure-store in the app). It never leaves the phone and is not backed up.
 *
 * Values saved before encryption existed are plain JSON. They are still read,
 * and are sealed again the first time they are read (or by
 * encryptExistingData at start-up), so nobody loses data on update.
 */

/** The parts of AsyncStorage this store needs. */
export interface StringStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
}

export interface KeyProvider {
  /** The 32-byte data key. Must never make a new key when reading the old one failed. */
  getKey(): Promise<Uint8Array>;
}

export type RandomBytes = (length: number) => Uint8Array;

export const SEALED_PREFIX = 'mb1:';
const NONCE_BYTES = 24;

export interface EncryptedStore extends KeyValueStore {
  keys(): Promise<string[]>;
  /** Seals every value still saved as plain JSON. Returns how many were sealed. */
  encryptExistingData(): Promise<number>;
}

export function createEncryptedStore(
  raw: StringStore,
  keyProvider: KeyProvider,
  randomBytes: RandomBytes,
  onUnreadable: (key: string, error: unknown) => void = () => {},
): EncryptedStore {
  async function seal(key: string, value: unknown) {
    const dataKey = await keyProvider.getKey();
    const nonce = randomBytes(NONCE_BYTES);
    const sealed = xchacha20poly1305(dataKey, nonce, utf8ToBytes(key)).encrypt(utf8ToBytes(JSON.stringify(value)));
    const out = new Uint8Array(nonce.length + sealed.length);
    out.set(nonce, 0);
    out.set(sealed, nonce.length);
    return SEALED_PREFIX + toBase64(out);
  }

  // Writes go one at a time, so start-up sealing never overwrites a newer save.
  let queue: Promise<unknown> = Promise.resolve();
  function exclusive<R>(fn: () => Promise<R>): Promise<R> {
    const run = queue.then(fn, fn);
    queue = run.catch(() => {});
    return run;
  }

  /** Seals a plain value, unless it changed since it was read. */
  function sealInPlace(key: string, plain: string, value: unknown) {
    return exclusive(async () => {
      if ((await raw.getItem(key)) !== plain) return false;
      await raw.setItem(key, await seal(key, value));
      return true;
    });
  }

  async function open(key: string, stored: string) {
    const dataKey = await keyProvider.getKey();
    const bytes = fromBase64(stored.slice(SEALED_PREFIX.length));
    const nonce = bytes.subarray(0, NONCE_BYTES);
    const plain = xchacha20poly1305(dataKey, nonce, utf8ToBytes(key)).decrypt(bytes.subarray(NONCE_BYTES));
    return JSON.parse(bytesToUtf8(plain));
  }

  const store: EncryptedStore = {
    async get<T>(key: string) {
      const stored = await raw.getItem(key);
      if (stored == null) return null;
      if (stored.startsWith(SEALED_PREFIX)) {
        try {
          return (await open(key, stored)) as T;
        } catch (error) {
          // Wrong key (e.g. the phone's keystore was reset) or a damaged value.
          // Treat it as missing rather than crash; the sealed text stays as it is.
          onUnreadable(key, error);
          return null;
        }
      }
      // Saved before encryption: read it, then seal it in place.
      let value: T;
      try {
        value = JSON.parse(stored) as T;
      } catch {
        return null;
      }
      await sealInPlace(key, stored, value);
      return value;
    },
    async set<T>(key: string, value: T) {
      await exclusive(async () => raw.setItem(key, await seal(key, value)));
    },
    async remove(key: string) {
      await exclusive(() => raw.removeItem(key));
    },
    async keys() {
      return [...(await raw.getAllKeys())];
    },
    async encryptExistingData() {
      let sealed = 0;
      for (const key of await raw.getAllKeys()) {
        const stored = await raw.getItem(key);
        if (stored == null || stored.startsWith(SEALED_PREFIX)) continue;
        let value: unknown;
        try {
          value = JSON.parse(stored);
        } catch {
          continue; // Not ours to touch.
        }
        if (await sealInPlace(key, stored, value)) sealed++;
      }
      return sealed;
    },
  };
  return store;
}

// Base64 without Buffer (not in Hermes) and without btoa on long strings.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const LOOKUP = new Uint8Array(128);
for (let i = 0; i < ALPHABET.length; i++) LOOKUP[ALPHABET.charCodeAt(i)] = i;

export function toBase64(bytes: Uint8Array): string {
  const parts: string[] = [];
  let chunk = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    chunk +=
      ALPHABET[(n >> 18) & 63] +
      ALPHABET[(n >> 12) & 63] +
      (i + 1 < bytes.length ? ALPHABET[(n >> 6) & 63] : '=') +
      (i + 2 < bytes.length ? ALPHABET[n & 63] : '=');
    if (chunk.length >= 8192) {
      parts.push(chunk);
      chunk = '';
    }
  }
  parts.push(chunk);
  return parts.join('');
}

export function fromBase64(text: string): Uint8Array {
  const clean = text.replace(/=+$/, '');
  if (/[^A-Za-z0-9+/]/.test(clean)) throw new Error('Not base64');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const n =
      (LOOKUP[clean.charCodeAt(i)] << 18) |
      (LOOKUP[clean.charCodeAt(i + 1)] << 12) |
      ((i + 2 < clean.length ? LOOKUP[clean.charCodeAt(i + 2)] : 0) << 6) |
      (i + 3 < clean.length ? LOOKUP[clean.charCodeAt(i + 3)] : 0);
    out[o++] = (n >> 16) & 255;
    if (i + 2 < clean.length) out[o++] = (n >> 8) & 255;
    if (i + 3 < clean.length) out[o++] = n & 255;
  }
  return out;
}
