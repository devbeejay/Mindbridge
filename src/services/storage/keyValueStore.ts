import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Smallest storage surface the app needs: JSON values under string keys.
 * Everything that is saved on the device goes through this, so swapping
 * AsyncStorage for SQLite or an encrypted store later touches one file.
 */
export interface KeyValueStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  /** Every key saved. Optional so simple stores still fit; data export and deletion need it. */
  keys?(): Promise<string[]>;
}

/** On the device (AsyncStorage on native, localStorage on web). */
export const deviceStore: KeyValueStore = {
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
