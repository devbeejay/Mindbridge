import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { InlineError, Note, OnboardingLayout, OtpInput, ScreenTitle, linkTextStyle } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useNow } from '@/features/onboarding/useNow';
import { authErrorMessage, formatCountdown, isNetworkError, routeAfterAuth } from '@/features/onboarding/flow';
import { AuthError, authService } from '@/services/auth';
import { minTapTarget, space } from '@/theme';

/**
 * Figma: Flow 1 / Verify code (OTP) (346:903) and its error state
 * "Verify code · wrong or expired" (443:1130).
 */
export default function VerifyScreen() {
  const params = useLocalSearchParams<{
    challengeId: string;
    destination: string;
    expiresAt: string;
    resendAvailableAt: string;
  }>();
  const { complete } = useOnboarding();
  const [challengeId, setChallengeId] = useState(params.challengeId);
  const [resendAt, setResendAt] = useState(Number(params.resendAvailableAt) || 0);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null);
  const now = useNow();

  const waitMs = resendAt - now;
  const canResend = waitMs <= 0 && !busy;

  const verify = async (value = code) => {
    if (value.length !== 6) return;
    setBusy('verify');
    setError('');
    try {
      const user = await authService.verifyCode(challengeId, value);
      routeAfterAuth(user, complete);
    } catch (e) {
      if (isNetworkError(e)) {
        router.push({ pathname: '/onboarding/no-connection', params: { mode: 'create', method: 'phone' } });
      } else {
        setError(authErrorMessage(e));
        setLocked(e instanceof AuthError && e.code === 'too-many-attempts');
      }
    } finally {
      setBusy(null);
    }
  };

  const resend = async () => {
    setBusy('resend');
    try {
      const c = await authService.resendCode(challengeId);
      setChallengeId(c.challengeId);
      setResendAt(c.resendAvailableAt);
      setCode('');
      setError('');
      setLocked(false);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const hasError = !!error;

  return (
    <OnboardingLayout
      gap={hasError ? space.base : space.xl}
      footer={
        hasError ? undefined : (
          <Button label="Verify" loading={busy === 'verify'} disabled={code.length !== 6 || !!busy} onPress={() => verify()} />
        )
      }>
      <ScreenTitle
        title="Check your phone"
        subtitle={
          hasError
            ? `We sent a 6-digit code to ${params.destination}.`
            : `We sent a 6-digit code to ${params.destination}. It expires in 10 minutes.`
        }
      />
      <OtpInput
        value={code}
        error={hasError}
        onChange={(c) => {
          setCode(c);
          if (hasError && !locked) setError('');
        }}
        onComplete={(c) => verify(c)}
      />

      {hasError ? (
        <>
          <InlineError message={error} />
          <Button
            label="Verify"
            loading={busy === 'verify'}
            disabled={code.length !== 6 || !!busy || locked}
            onPress={() => verify()}
          />
          <Button
            label="Send a new code"
            variant="secondary"
            loading={busy === 'resend'}
            disabled={!canResend}
            onPress={resend}
          />
          <Text variant="label2" color="textMuted">
            {waitMs > 0
              ? `You can ask for a new code in ${formatCountdown(waitMs)}. After 5 wrong tries you'll need to wait 10 minutes.`
              : "You can ask for a new code now. After 5 wrong tries you'll need to wait 10 minutes."}
          </Text>
        </>
      ) : (
        <>
          <View style={styles.resend}>
            {waitMs > 0 ? (
              <Text variant="label2" color="textMuted" style={styles.center}>
                Resend code in {formatCountdown(waitMs)}
              </Text>
            ) : (
              <Pressable accessibilityRole="button" disabled={!canResend} onPress={resend} style={styles.link}>
                <Text style={linkTextStyle}>Resend code</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              style={styles.link}
              onPress={() => router.replace({ pathname: '/onboarding/sign-in', params: { method: 'email' } })}>
              <Text style={linkTextStyle}>Use email instead</Text>
            </Pressable>
          </View>
          <Note icon="lock">Your number is only used to sign you in. We never share it.</Note>
        </>
      )}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  resend: { alignItems: 'center', gap: space.xxs },
  center: { textAlign: 'center' },
  link: { minHeight: minTapTarget, justifyContent: 'center' },
});
