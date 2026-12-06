import { createMemoryStore } from '../keyValueStore';
import { clearPersonalData, isPersonalKey, onLocalDataChanged, readPersonalData, writePersonalData } from '../localData';

describe('personal data on the phone', () => {
  it('tells personal keys from device settings and account records', () => {
    expect(isPersonalKey('mindbridge.journal.v1')).toBe(true);
    expect(isPersonalKey('mindbridge.onboarding.v1')).toBe(true);
    expect(isPersonalKey('mindbridge.themePreference')).toBe(false);
    expect(isPersonalKey('mindbridge.account.deletions.v1')).toBe(false);
    expect(isPersonalKey('someOtherLibrary')).toBe(false);
  });

  it('reads, clears and writes back, telling listeners each time', async () => {
    const store = createMemoryStore();
    await store.set('mindbridge.checkins.v1', [{ id: 1 }]);
    await store.set('mindbridge.themePreference', 'highContrast');
    const listener = jest.fn();
    const off = onLocalDataChanged(listener);

    const snapshot = await readPersonalData(store);
    expect(snapshot).toEqual({ 'mindbridge.checkins.v1': [{ id: 1 }] });

    await clearPersonalData(store);
    expect(await store.get('mindbridge.checkins.v1')).toBeNull();
    expect(await store.get('mindbridge.themePreference')).toBe('highContrast');

    await writePersonalData(store, { ...snapshot, 'mindbridge.account.x': 1 });
    expect(await store.get('mindbridge.checkins.v1')).toEqual([{ id: 1 }]);
    expect(await store.get('mindbridge.account.x')).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);
    off();
  });
});
