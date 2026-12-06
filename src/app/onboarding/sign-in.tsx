import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import {
  InlineError,
  LabelDivider,
  OnboardingLayout,
  ScreenTitle,
  SegmentedControl,
  TextField,
  Wordmark,
  linkTextStyle,
} from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { authErrorMessage, isNetworkError, routeAfterAuth } from '@/features/onboarding/flow';
import { authService } from '@/services/auth';
import { minTapTarget, space } from '@/theme';

type Method = 'phone' | 'email';
type Mode = 'signin' | 'create';

/**
 * Figma: Flow 1 / Sign in (346:835). The same screen handles account
 * creation by phone or email ("Continue with Email" on Sign up), since the
 * fields are the same.
 */
export default function SignInScreen() {
  const params = useLocalSearchParams<{ mode?: Mode; method?: Method; phone?: string; email?: string }>();
  const { complete } = useOnboarding();
  const [mode, setMode] = useState<Mode>(params.mode === 'create' ? 'create' : 'signin');
  const [method, setMethod] = useState<Method>(params.method === 'email' ? 'email' : 'phone');
  const [phone, setPhone] = useState(params.phone ?? '');
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'submit' | 'google' | 'apple' | null>(null);
  const [error, setError] = useState('');

  const creating = mode === 'create';
  const title = creating ? 'Create your safe space' : 'Welcome back';
  const subtitle =
    method === 'phone'
      ? "We'll text you a 6-digit code. No password needed."
      : creating
        ? 'Use your email and a password of at least 8 characters.'
        : 'Sign in with your email and password.';

  const handleError = (e: unknown) => {
    if (isNetworkError(e)) {
      router.push({ pathname: '/onboarding/no-connection', params: { mode, method, phone, email } });
    } else {
      setError(authErrorMessage(e));
    }
  };

  const submit = async () => {
    setError('');
    setBusy('submit');
    try {
      if (method === 'phone') {
        const c = await authService.sendPhoneCode(phone);
        router.push({
          pathname: '/onboarding/verify',
          params: {
            challengeId: c.challengeId,
            destination: c.destination,
            expiresAt: String(c.expiresAt),
            resendAvailableAt: String(c.resendAvailableAt),
          },
        });
      } else {
        const user = creating
          ? await authService.signUpWithEmail(email, password)
          : await authService.signInWithEmail(email, password);
        routeAfterAuth(user, complete);
      }
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(null);
    }
  };

  const sso = async (provider: 'google' | 'apple') => {
    setError('');
    setBusy(provider);
    try {
      const user = provider === 'google' ? await authService.signInWithGoogle() : await authService.signInWithApple();
      routeAfterAuth(user, complete);
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(null);
    }
  };

  const canSubmit = method === 'phone' ? phone.trim().length > 0 : email.trim().length > 0 && password.length > 0;
  const submitLabel = method === 'phone' ? 'Send code' : creating ? 'Create account' : 'Sign in';

  return (
    <OnboardingLayout
      showBack={router.canGoBack()}
      footer={
        <View style={styles.footer}>
          <Text variant="label2" color="textMuted">
            {creating ? 'Already have an account?' : 'New to MindBridge?'}
          </Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            style={{ minHeight: minTapTarget, justifyContent: 'center' }}
            onPress={() => {
              setError('');
              if (creating) setMode('signin');
              else router.replace('/onboarding/sign-up');
            }}>
            <Text style={linkTextStyle}>{creating ? 'Sign in' : 'Create account'}</Text>
          </Pressable>
        </View>
      }>
      <Wordmark />
      <ScreenTitle title={title} subtitle={subtitle} />
      <SegmentedControl
        options={[
          { value: 'email', label: 'Email' },
          { value: 'phone', label: 'Phone' },
        ]}
        value={method}
        onChange={(m) => {
          setError('');
          setMethod(m);
        }}
      />

      {method === 'phone' ? (
        <TextField
          label="Phone number"
          placeholder="+234 801 234 5678"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          returnKeyType="send"
          onSubmitEditing={canSubmit ? submit : undefined}
        />
      ) : (
        <View style={styles.fields}>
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
          />
          <TextField
            label="Password"
            icon="lock"
            placeholder={creating ? 'At least 8 characters' : 'Your password'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={creating ? 'newPassword' : 'password'}
            autoComplete={creating ? 'new-password' : 'current-password'}
            returnKeyType="go"
            onSubmitEditing={canSubmit ? submit : undefined}
          />
          {!creating && (
            <Pressable
              accessibilityRole="button"
              style={styles.forgot}
              onPress={() => router.push({ pathname: '/onboarding/forgot-password', params: { email } })}>
              <Text style={linkTextStyle}>Forgot password?</Text>
            </Pressable>
          )}
        </View>
      )}

      {error ? <InlineError message={error} /> : null}

      <Button label={submitLabel} loading={busy === 'submit'} disabled={!canSubmit || !!busy} onPress={submit} />

      <LabelDivider label="or continue with" />

      <View style={styles.social}>
        <Button
          label="Google"
          variant="outlineStrong"
          fullWidth={false}
          style={styles.socialButton}
          icon={<FlowIcon name="googleOutline" />}
          loading={busy === 'google'}
          disabled={!!busy}
          onPress={() => sso('google')}
        />
        <Button
          label="Apple"
          variant="outlineStrong"
          fullWidth={false}
          style={styles.socialButton}
          icon={<FlowIcon name="appleOutline" />}
          loading={busy === 'apple'}
          disabled={!!busy}
          onPress={() => sso('apple')}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  fields: { gap: space.base },
  forgot: { alignSelf: 'flex-end', minHeight: minTapTarget, justifyContent: 'center' },
  social: { flexDirection: 'row', gap: space.sm },
  socialButton: { flex: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, minHeight: minTapTarget },
});
