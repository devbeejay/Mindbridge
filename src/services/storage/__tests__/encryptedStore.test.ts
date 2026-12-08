import AsyncStorage from '@react-native-async-storage/async-storage';

import { getRandomBytes } from 'expo-crypto';

import { createEncryptedStore, fromBase64, SEALED_PREFIX, toBase64, type StringStore } from '../encryptedStore';
import { deviceStore, encryptExistingDeviceData } from '../keyValueStore';
import { clearPersonalData, readPersonalData } from '../localData';

function memoryStrings(): StringStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (k) => data.get(k) ?? null,
    setItem: async (k, v) => void data.set(k, v),
    removeItem: async (k) => void data.delete(k),
    getAllKeys: async () => [...data.keys()],
  };
}
const fixedKey = (key: Uint8Array) => ({ getKey: async () => key });
const rand = (n: number) => getRandomBytes(n);

describe('encrypted store', () => {
  const entry = { id: 'e1', text: 'Felt anxious before the exam', mood: 2 };

  it('saves sealed text, never the plain value, and reads it back', async () => {
    const raw = memoryStrings();
    const store = createEncryptedStore(raw, fixedKey(rand(32)), rand);
    await store.set('mindbridge.journal.v1', [entry]);

    const saved = raw.data.get('mindbridge.journal.v1')!;
    expect(saved.startsWith(SEALED_PREFIX)).toBe(true);
    expect(saved).not.toContain('anxious');
    expect(await store.get('mindbridge.journal.v1')).toEqual([entry]);
  });

  it('uses a fresh nonce for every write', async () => {
    const raw = memoryStrings();
    const store = createEncryptedStore(raw, fixedKey(rand(32)), rand);
    await store.set('k', 'same');
    const first = raw.data.get('k');
    await store.set('k', 'same');
    expect(raw.data.get('k')).not.toBe(first);
  });

  it('will not open a value under the wrong key or a different name', async () => {
    const raw = memoryStrings();
    const warn = jest.fn();
    await createEncryptedStore(raw, fixedKey(rand(32)), rand).set('a', entry);
    expect(await createEncryptedStore(raw, fixedKey(rand(32)), rand, warn).get('a')).toBeNull();
    expect(warn).toHaveBeenCalledWith('a', expect.anything());

    const key = rand(32);
    const store = createEncryptedStore(raw, fixedKey(key), rand, warn);
    await store.set('a', entry);
    raw.data.set('b', raw.data.get('a')!); // copied under another name
    expect(await store.get('b')).toBeNull();
  });

  it('notices tampering', async () => {
    const raw = memoryStrings();
    const store = createEncryptedStore(raw, fixedKey(rand(32)), rand);
    await store.set('a', entry);
    const bytes = fromBase64(raw.data.get('a')!.slice(SEALED_PREFIX.length));
    bytes[bytes.length - 1] ^= 1;
    raw.data.set('a', SEALED_PREFIX + toBase64(bytes));
    expect(await store.get('a')).toBeNull();
  });

  it('reads data saved before encryption and seals it on first read', async () => {
    const raw = memoryStrings();
    raw.data.set('mindbridge.checkins.v1', JSON.stringify([{ mood: 4 }]));
    const store = createEncryptedStore(raw, fixedKey(rand(32)), rand);

    expect(await store.get('mindbridge.checkins.v1')).toEqual([{ mood: 4 }]);
    expect(raw.data.get('mindbridge.checkins.v1')!.startsWith(SEALED_PREFIX)).toBe(true);
    expect(await store.get('mindbridge.checkins.v1')).toEqual([{ mood: 4 }]);
  });

  it('seals all old data at start-up without overwriting a newer save', async () => {
    const raw = memoryStrings();
    raw.data.set('mindbridge.journal.v1', JSON.stringify([entry]));
    raw.data.set('mindbridge.safetyPlan.v1', JSON.stringify({ steps: ['Call Ada'] }));
    raw.data.set('notJson', 'plain text from another library');
    const store = createEncryptedStore(raw, fixedKey(rand(32)), rand);

    const migrating = store.encryptExistingData();
    await store.set('mindbridge.safetyPlan.v1', { steps: ['Newer'] });
    expect(await migrating).toBeGreaterThanOrEqual(1);

    expect(await store.get('mindbridge.safetyPlan.v1')).toEqual({ steps: ['Newer'] });
    expect(await store.get('mindbridge.journal.v1')).toEqual([entry]);
    expect(raw.data.get('notJson')).toBe('plain text from another library');
    for (const [k, v] of raw.data) if (k.startsWith('mindbridge.')) expect(v.startsWith(SEALED_PREFIX)).toBe(true);
    expect(await store.encryptExistingData()).toBe(0);
  });

  it('round-trips base64 of every length, and large journals', () => {
    for (let n = 0; n < 40; n++) {
      const b = rand(n);
      expect(fromBase64(toBase64(b))).toEqual(b);
      expect(toBase64(b)).toBe(btoa(String.fromCharCode(...b)));
    }
    const big = rand(300_000);
    expect(fromBase64(toBase64(big))).toEqual(big);
  });
});

describe('the app device store (keystore key)', () => {
  beforeEach(() => AsyncStorage.clear());

  it('encrypts in AsyncStorage, and export and delete still work', async () => {
    await AsyncStorage.setItem('mindbridge.onboarding.v1', JSON.stringify({ completed: true }));
    await deviceStore.set('mindbridge.journal.v1', [{ text: 'private words' }]);
    await deviceStore.set('mindbridge.themePreference', 'light');
    await encryptExistingDeviceData();

    for (const key of await AsyncStorage.getAllKeys()) {
      const raw = (await AsyncStorage.getItem(key))!;
      expect(raw.startsWith(SEALED_PREFIX)).toBe(true);
      expect(raw).not.toContain('private');
    }
    // Export gives the person their own data in readable form.
    expect(await readPersonalData(deviceStore)).toEqual({
      'mindbridge.journal.v1': [{ text: 'private words' }],
      'mindbridge.onboarding.v1': { completed: true },
    });
    await clearPersonalData(deviceStore);
    expect(await AsyncStorage.getAllKeys()).toEqual(['mindbridge.themePreference']);
    expect(await deviceStore.get('mindbridge.themePreference')).toBe('light');
  });
});
