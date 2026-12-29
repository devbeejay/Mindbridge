import { act, render, screen } from '@testing-library/react-native';
import { useEffect } from 'react';
import { Text } from 'react-native';

import { authService } from '@/services/auth';
import { createMemoryStore } from '@/services/storage/keyValueStore';
import { clearPersonalData } from '@/services/storage/localData';

import { ONBOARDING_STORAGE_KEY, OnboardingProvider, useOnboarding } from '../OnboardingContext';

const ref: { current: ReturnType<typeof useOnboarding> | null } = { current: null };
function Probe() {
  const value = useOnboarding();
  useEffect(() => {
    ref.current = value;
  });
  const api = value;
  return <Text>{api.hydrated ? (api.completed ? 'done' : 'setup') : 'loading'}</Text>;
}

const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));

describe('onboarding persistence', () => {
  it('remembers that set-up is finished across launches', async () => {
    const store = createMemoryStore();
    const first = await render(<OnboardingProvider store={store}><Probe /></OnboardingProvider>);
    await flush();
    expect(screen.getByText('setup')).toBeTruthy();
    await act(async () => {
      ref.current!.recordConsent({ termsAndPrivacy: true, storeEntries: true, usageAnalytics: false, reminders: false });
      ref.current!.complete();
    });
    await flush();
    await first.unmount();

    await render(<OnboardingProvider store={store}><Probe /></OnboardingProvider>);
    await flush();
    expect(screen.getByText('done')).toBeTruthy();
    expect(ref.current!.consent?.purposes.termsAndPrivacy).toBe(true);
  });

  it('keeps earlier consent records when choices change, and starts over after a wipe', async () => {
    const store = createMemoryStore();
    await render(<OnboardingProvider store={store}><Probe /></OnboardingProvider>);
    await flush();
    await act(async () => {
      ref.current!.recordConsent({ termsAndPrivacy: true, storeEntries: true, usageAnalytics: false, reminders: false });
      ref.current!.complete();
    });
    await act(async () => {
      ref.current!.recordConsent({ termsAndPrivacy: true, storeEntries: true, usageAnalytics: true, reminders: false }, 'settings');
    });
    await flush();
    expect(ref.current!.consent?.source).toBe('settings');
    expect(ref.current!.consentHistory).toHaveLength(1);
    expect(await store.get(ONBOARDING_STORAGE_KEY)).toMatchObject({ completed: true });

    await act(() => clearPersonalData(store));
    await flush();
    expect(screen.getByText('setup')).toBeTruthy();
    expect(ref.current!.consent).toBeNull();
  });

  it('keeps the chosen name for its owner only', async () => {
    const store = createMemoryStore();
    const first = await render(<OnboardingProvider store={store}><Probe /></OnboardingProvider>);
    await flush();
    await act(async () => void (await authService.signInWithEmail('ada@example.com', 'password1')));
    await act(async () => ref.current!.setDisplayName('  Ada   Obi '));
    await flush();
    expect(ref.current!.displayName).toBe('Ada Obi');
    await first.unmount();

    await render(<OnboardingProvider store={store}><Probe /></OnboardingProvider>);
    await flush();
    expect(ref.current!.displayName).toBe('Ada Obi');

    // Someone else signs in on the same phone.
    await act(async () => void (await authService.signInWithEmail('bola@example.com', 'password1')));
    expect(ref.current!.displayName).toBeNull();
    await act(async () => void (await authService.signInWithEmail('ada@example.com', 'password1')));
    expect(ref.current!.displayName).toBe('Ada Obi');

    await act(async () => ref.current!.setDisplayName(' '));
    expect(ref.current!.displayName).toBeNull();
    await act(() => authService.signOut());
  });
});
