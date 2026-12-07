import { createMemoryStore } from '@/services/storage/keyValueStore';
import { createSubscriptionState } from '@/features/subscription/subscriptionState';

import { createLocalSubscriptionStore } from '../subscriptionStore';
import { createMockPaymentProvider } from '../mockPaymentProvider';

const NOW = new Date('2026-11-11T09:00:00Z');

function setup(outcomes = {}) {
  let now = NOW;
  const kv = createMemoryStore();
  const provider = createMockPaymentProvider({ latency: 0, now: () => now, outcomes });
  const state = createSubscriptionState(createLocalSubscriptionStore(kv), provider, () => now);
  return { state, provider, kv, setNow: (d: Date) => (now = d) };
}

describe('mock payment provider and subscription state', () => {
  it('starts a 7-day card trial on the yearly plan and saves it on the device', async () => {
    const { state, kv } = setup();
    const result = await state.checkout({ planId: 'plus-yearly', method: 'card', withTrial: true });
    expect(result.status).toBe('succeeded');
    const sub = state.getState().subscription!;
    expect(sub.trialEndsAt).toBe('2026-11-18T09:00:00.000Z');
    expect(sub.currentPeriodEndsAt).toBe(sub.trialEndsAt);
    expect(sub.autoRenews).toBe(true);
    const reloaded = await createLocalSubscriptionStore(kv).load();
    expect(reloaded.subscription?.id).toBe(sub.id);
  });

  it('reports a declined card without creating a subscription', async () => {
    const { state } = setup({ card: 'declined' });
    expect(await state.checkout({ planId: 'plus-monthly', method: 'card', withTrial: false })).toEqual({ status: 'failed', reason: 'declined' });
    expect(state.getState().subscription).toBeNull();
  });

  it('keeps a bank transfer pending until the money arrives, then unlocks a one-off year', async () => {
    const { state, provider } = setup({ transfer: 'neverArrives' });
    const result = await state.checkout({ planId: 'plus-yearly', method: 'bank_transfer', withTrial: false });
    expect(result.status).toBe('pending');
    const pending = state.getState().pending!;
    expect(pending.amountKobo).toBe(29_900_00);
    expect(pending.bankAccount?.accountNumber).toBeTruthy();
    expect(new Date(pending.expiresAt).getTime() - NOW.getTime()).toBe(30 * 60_000);

    expect((await state.checkPending()).status).toBe('pending');
    provider.setOutcomes({ transfer: 'confirmOnCheck' });
    expect((await state.checkPending()).status).toBe('succeeded');
    const sub = state.getState().subscription!;
    expect(state.getState().pending).toBeNull();
    expect(sub.autoRenews).toBe(false);
    expect(sub.trialEndsAt).toBeUndefined();
    expect(sub.currentPeriodEndsAt).toBe('2027-11-11T09:00:00.000Z');
  });

  it('expires a pending payment after its window', async () => {
    const { state, setNow } = setup();
    await state.checkout({ planId: 'plus-monthly', method: 'ussd', withTrial: false });
    expect(state.getState().pending?.ussdCode).toBeTruthy();
    setNow(new Date(NOW.getTime() + 31 * 60_000));
    expect((await state.checkPending()).status).toBe('expired');
  });

  it('cancels at period end and resumes', async () => {
    const { state } = setup();
    await state.checkout({ planId: 'plus-monthly', method: 'card', withTrial: false });
    await state.cancel();
    expect(state.getState().subscription?.cancelledAt).toBeTruthy();
    expect(state.getState().subscription?.autoRenews).toBe(false);
    await state.resume();
    expect(state.getState().subscription?.cancelledAt).toBeUndefined();
    expect(state.getState().subscription?.autoRenews).toBe(true);
  });

  it('restores: found, none and offline', async () => {
    const { state, provider } = setup();
    expect((await state.restore()).status).toBe('none');
    provider.setOutcomes({ restore: 'network' });
    expect(await state.restore()).toEqual({ status: 'failed', reason: 'network' });
    provider.setOutcomes({ restore: 'found' });
    expect((await state.restore()).status).toBe('restored');
    expect(state.getState().subscription).not.toBeNull();
  });

  it('accepts school emails only for the student plan', async () => {
    const { state } = setup();
    expect(await state.verifyStudent('ada@gmail.com')).toBe(false);
    expect(await state.verifyStudent('Ada@unilag.edu.ng ')).toBe(true);
    expect(state.getState().studentEmail).toBe('ada@unilag.edu.ng');
  });

  it('counts each new reflection once on the free tier, and none on MindBridge+', async () => {
    const { state } = setup();
    await state.recordReflection('r1');
    await state.recordReflection('r1');
    await state.recordReflection('r2');
    expect(state.getState().usage).toMatchObject({ reflections: 2, opened: ['r1', 'r2'] });
    await state.checkout({ planId: 'plus-monthly', method: 'card', withTrial: false });
    await state.recordReflection('r3');
    expect(state.getState().usage?.reflections).toBe(2);
  });
});
