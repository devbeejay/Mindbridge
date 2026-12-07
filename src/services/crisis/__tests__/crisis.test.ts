import { Linking } from 'react-native';

import { createMemoryStore } from '@/services/storage/keyValueStore';

import { createLocalCrisisStore, isValidPhone, launcher, normalisePhone, smsUrl, telUrl } from '..';

describe('phone helpers', () => {
  it('normalises and validates Nigerian and international numbers', () => {
    expect(normalisePhone(' 0803 123-4567 ')).toBe('08031234567');
    expect(normalisePhone('+234 803 123 4567')).toBe('+2348031234567');
    expect(isValidPhone('0803 123 4567')).toBe(true);
    expect(isValidPhone('+234 803 123 4567')).toBe(true);
    expect(isValidPhone('+44 20 7946 0958')).toBe(true);
    expect(isValidPhone('0803')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });

  it('builds SMS links for iOS and Android with the message encoded', () => {
    expect(smsUrl('0803 123 4567', 'Call me & come', 'ios')).toBe('sms:08031234567&body=Call%20me%20%26%20come');
    expect(smsUrl('0803 123 4567', 'Hi', 'android')).toBe('sms:08031234567?body=Hi');
    expect(telUrl('0800 078 7746')).toBe('tel:08000787746');
  });
});

describe('launcher', () => {
  afterEach(() => jest.restoreAllMocks());

  it('reports opened when the dialler opens, failed when nothing can handle it', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);
    await expect(launcher.call('112')).resolves.toBe('opened');
    expect(open).toHaveBeenCalledWith('tel:112');
    open.mockRejectedValueOnce(new Error('no handler'));
    await expect(launcher.text('08031234567', 'Hi')).resolves.toBe('failed');
  });
});

describe('local crisis store', () => {
  it('keeps the trusted contact and safety plan on the device', async () => {
    const store = createLocalCrisisStore(createMemoryStore());
    expect(await store.getTrustedContact()).toBeNull();
    expect((await store.getSafetyPlan()).coping).toEqual([]);

    await store.saveTrustedContact({ name: 'Ada', phone: '08031234567', message: 'Call me', updatedAt: 'x' });
    await store.saveSafetyPlan({ ...(await store.getSafetyPlan()), coping: ['Walk'] });
    expect((await store.getTrustedContact())?.name).toBe('Ada');
    expect((await store.getSafetyPlan()).coping).toEqual(['Walk']);

    await store.clear();
    expect(await store.getTrustedContact()).toBeNull();
  });

  it('fills sections missing from an older saved plan', async () => {
    const kv = createMemoryStore();
    await kv.set('mindbridge.crisis.safetyPlan.v1', { coping: ['Music'] });
    const plan = await createLocalCrisisStore(kv).getSafetyPlan();
    expect(plan.coping).toEqual(['Music']);
    expect(plan.makingSafe).toEqual([]);
  });
});
