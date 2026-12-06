import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Note, OnboardingLayout, ScreenTitle, TextField } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { isNetworkError } from '@/features/onboarding/flow';
import { authService } from '@/services/auth';
import { space } from '@/theme';

/**
 * Figma: Flow 1 / Sign up · no connection (443:1162). What the person typed is
 * kept, so "Try again" goes back to the form with it filled in.
 */
export default function NoConnectionScreen() {
  const params = useLocalSearchParams<{ mode?: string; method?: string; phone?: string; email?: string }>();
  const [phone, setPhone] = useState(params.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);
  const showPhone = params.method !== 'email';

  const retry = async () => {
    if (!showPhone) {
      router.replace({ pathname: '/onboarding/sign-in', params: { ...params } });
      return;
    }
    setBusy(true);
    setStillOffline(false);
    try {
      const c = await authService.sendPhoneCode(phone);
      router.replace({
        pathname: '/onboarding/verify',
        params: {
          challengeId: c.challengeId,
          destination: c.destination,
          expiresAt: String(c.expiresAt),
          resendAvailableAt: String(c.resendAvailableAt),
        },
      });
    } catch (e) {
      if (isNetworkError(e)) setStillOffline(true);
      else router.replace({ pathname: '/onboarding/sign-in', params: { ...params, phone } });
    } finally {
      setBusy(false);
    }
  };

  const useOffline = async () => {
    // Offline use starts as a local anonymous account; it can be upgraded later.
    await authService.signInAnonymously();
    router.replace('/onboarding/consent');
  };

  return (
    <OnboardingLayout gap={14}>
      <Note icon="wifiOff" tone="warning">
        {stillOffline
          ? 'Still no connection. Your details are saved here, so you can try again in a moment.'
          : "No connection. We saved what you entered and will try again when you're back online."}
      </Note>
      <ScreenTitle title={params.mode === 'signin' ? 'Welcome back' : 'Create your safe space'} />
      {showPhone ? (
        <TextField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
        />
      ) : (
        <TextField label="Email address" icon="mail" value={params.email ?? ''} editable={false} />
      )}
      <Button label="Try again" loading={busy} disabled={busy} onPress={retry} style={{ marginTop: space.xxs }} />
      <Button label="Use MindBridge offline" variant="secondary" disabled={busy} onPress={useOffline} />
      <Text variant="label2" color="textMuted">
        You can check in and write without a connection. We sync when you are online.
      </Text>
    </OnboardingLayout>
  );
}
