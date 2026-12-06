import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { HeroBadge, InlineError, Note, OnboardingLayout, ScreenTitle, TextField } from '@/components/onboarding';
import { Button } from '@/components/ui';
import { authErrorMessage, isNetworkError } from '@/features/onboarding/flow';
import { authService, maskEmail } from '@/services/auth';

/**
 * Forgot password. Not drawn in Figma (gap check, Flow 1); built from the
 * same parts as the Sign in and Waiting for consent screens.
 */
export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async () => {
    setBusy(true);
    setError('');
    try {
      await authService.sendPasswordReset(email);
      setSentTo(email.trim());
    } catch (e) {
      setError(
        isNetworkError(e) ? 'No connection. Please try again when you are back online.' : authErrorMessage(e),
      );
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <OnboardingLayout
        footer={
          <>
            <Button label="Back to sign in" onPress={() => router.back()} />
            <Button label="Send it again" variant="secondary" loading={busy} onPress={send} />
          </>
        }>
        <HeroBadge icon="mail" badge="tint" />
        <ScreenTitle
          title="Check your email"
          subtitle={`If ${maskEmail(sentTo)} has a MindBridge account, we've sent a link to reset your password. It works for 1 hour.`}
        />
        <Note icon="info" tone="neutral">
          Can&apos;t find it? Check your spam folder, or try signing in with your phone number instead.
        </Note>
      </OnboardingLayout>
    );
  }

  return (
    <OnboardingLayout
      footer={<Button label="Send reset link" loading={busy} disabled={!email.trim() || busy} onPress={send} />}>
      <ScreenTitle
        title="Reset your password"
        subtitle="Enter the email you signed up with. We'll send you a link to choose a new password."
      />
      <TextField
        label="Email address"
        icon="mail"
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        autoComplete="email"
        autoFocus
        returnKeyType="send"
        onSubmitEditing={email.trim() ? send : undefined}
      />
      {error ? <InlineError message={error} /> : null}
    </OnboardingLayout>
  );
}
