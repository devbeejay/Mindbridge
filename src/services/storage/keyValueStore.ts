import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytes } from 'expo-crypto';
import { Platform } from 'react-native';

import { createEncryptedStore } from './encryptedStore';
import { secureKeyProvider } from './secureKey';

/**
 * Smallest storage surface the app needs: JSON values under string keys.
 * Everything that is saved on the device goes through this, so swapping
 * AsyncStorage for SQLite later touches one file.
 */
export interface KeyValueStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  /** Every key saved. Optional so simple stores still fit; data export and deletion need it. */
  keys?(): Promise<string[]>;
}

/** Plain JSON in AsyncStorage (localStorage on web). Only the web preview uses it directly. */
export const plainDeviceStore: KeyValueStore = {
  async get<T>(key: string) {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  async set<T>(key: string, value: T) {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async remove(key: string) {
    await AsyncStorage.removeItem(key);
  },
  async keys() {
    return [...(await AsyncStorage.getAllKeys())];
  },
};

/**
 * Encrypted on the phone: every value is sealed with a key kept in the
 * Android Keystore / iOS Keychain (see encryptedStore.ts). The web preview
 * has no keystore, so it stays plain there; it is a design preview, not where
 * people keep their data.
 */
export const encryptsOnThisPlatform = Platform.OS === 'ios' || Platform.OS === 'android';

const encryptedDeviceStore = encryptsOnThisPlatform
  ? createEncryptedStore(AsyncStorage, secureKeyProvider, getRandomBytes, (key) =>
      console.warn(`Saved data under ${key} could not be decrypted and was skipped.`),
    )
  : null;

/** On the device. Use this everywhere. */
export const deviceStore: KeyValueStore = encryptedDeviceStore ?? plainDeviceStore;

/** Seals data saved before encryption existed. Safe to call on every start. */
export async function encryptExistingDeviceData() {
  return encryptedDeviceStore ? encryptedDeviceStore.encryptExistingData() : 0;
}

/** For tests and previews: forgets everything on reload. */
export function createMemoryStore(): KeyValueStore {
  const data = new Map<string, string>();
  return {
    async get<T>(key: string) {
      const raw = data.get(key);
      return raw == null ? null : (JSON.parse(raw) as T);
    },
    async set<T>(key: string, value: T) {
      data.set(key, JSON.stringify(value));
    },
    async remove(key: string) {
      data.delete(key);
    },
    async keys() {
      return [...data.keys()];
    },
  };
}
