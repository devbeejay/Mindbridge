import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle, Wordmark } from '@/components/onboarding';
import { APPLE_BLACK, Button, Divider, InlineError, ListRow, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { authErrorMessage, isNetworkError, routeAfterAuth } from '@/features/onboarding/flow';
import { storageClaims } from '@/features/onboarding/storageClaims';
import { authService, type AuthUser } from '@/services/auth';
import { minTapTarget, space, useTheme } from '@/theme';

/**
 * Only promises that are built (PR 18). Figma's "NDPA-safe" pill and "Your data
 * never leaves Nigeria" wait on legal sign-off and the hosting-region decision.
 */
const promises: { icon: FlowIconName; label: string }[] = [
  { icon: 'pillShield', label: storageClaims().pill },
  { icon: 'pillEyeOff', label: 'Anonymous if you prefer' },
  { icon: 'pillCheck', label: 'Delete everything any time' },
];

/**
 * Figma: Flow 1 / Sign up, "Create your safe space" (107:47360), redesigned
 * 7 Dec 2026 at Roseline's request:
 * - the three trust pills became one calm panel of plain promises (no wrapping pills);
 * - Google and Apple stay full width; Apple is white (29 Dec 2026), as its guidelines allow only black or white;
 * - email and phone share one row, same style;
 * - "Stay anonymous" is a card that says what it means, not a fifth button;
 * - signing in is a quiet link pinned at the bottom, like Sign in's "Create account".
 */
export default function SignUpScreen() {
  const t = useTheme();
  const { complete } = useOnboarding();
  const [busy, setBusy] = useState<'google' | 'apple' | null>(null);
  const [error, setError] = useState('');

  const sso = async (provider: 'google' | 'apple') => {
    setError('');
    setBusy(provider);
    try {
      const user: AuthUser =
        provider === 'google' ? await authService.signInWithGoogle() : await authService.signInWithApple();
      await routeAfterAuth(user, complete);
    } catch (e) {
      if (isNetworkError(e)) router.push({ pathname: '/onboarding/no-connection', params: { mode: 'create' } });
      else setError(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const createWith = (method: 'email' | 'phone') =>
    router.push({ pathname: '/onboarding/sign-in', params: { mode: 'create', method } });

  return (
    <OnboardingLayout
      showBack={false}
      gap={space.xl}
      footer={
        <View style={styles.footer}>
          <Text variant="label2" color="textMuted">
            Already have an account?
          </Text>
          <Button
            variant="text"
            label="Sign in"
            disabled={!!busy}
            onPress={() => router.push({ pathname: '/onboarding/sign-in', params: { mode: 'signin', method: 'phone' } })}
          />
        </View>
      }>
      <Wordmark />

      <View style={{ gap: t.spacing[4] }}>
        {/* Figma copy is "begin no pressure"; a comma is added. */}
        <ScreenTitle title="Create your safe space" subtitle="Choose how you'd like to begin, no pressure." />
        <View
          style={[
            styles.promises,
            { backgroundColor: t.colors.greenSoft, borderRadius: t.radii.lg, padding: t.spacing[4], gap: t.spacing[2] },
          ]}>
          {promises.map((p) => (
            <View key={p.label} style={[styles.promise, { gap: t.spacing[3] }]}>
              <FlowIcon name={p.icon} size={16} color={t.colors.green700} />
              <Text variant="label" color="ink" style={styles.promiseText}>
                {p.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: t.spacing[3] }}>
        <Button
          label="Continue with Google"
          icon={<FlowIcon name="google" />}
          loading={busy === 'google'}
          disabled={!!busy}
          onPress={() => sso('google')}
        />
        <Button
          label="Continue with Apple"
          variant="apple"
          icon={<FlowIcon name="apple" color={APPLE_BLACK} />}
          loading={busy === 'apple'}
          disabled={!!busy}
          onPress={() => sso('apple')}
        />
        <View style={[styles.pair, { gap: t.spacing[3] }]}>
          <Button
            label="Email"
            accessibilityLabel="Continue with email"
            variant="neutral"
            fullWidth={false}
            style={styles.half}
            icon={<FlowIcon name="envelope" />}
            disabled={!!busy}
            onPress={() => createWith('email')}
          />
          <Button
            label="Phone"
            accessibilityLabel="Continue with phone number"
            variant="neutral"
            fullWidth={false}
            style={styles.half}
            icon={<FlowIcon name="phone" />}
            disabled={!!busy}
            onPress={() => createWith('phone')}
          />
        </View>
        {error ? <InlineError message={error} /> : null}
      </View>

      <View style={{ gap: t.spacing[4] }}>
        <Divider label="or" />
        <ListRow
          icon={<FlowIcon name="eyeSlash" />}
          title="Stay anonymous"
          subtitle="No name, email or number needed"
          onPress={busy ? undefined : () => router.push('/onboarding/anonymous')}
        />
        {/* Links open the policy screens once they exist. */}
        <Text variant="caption" color="inkMuted" style={styles.legal}>
          By continuing you agree to our{' '}
          <Text variant="caption" color="green700">
            Terms
          </Text>{' '}
          and{' '}
          <Text variant="caption" color="green700">
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  promises: {},
  promise: { flexDirection: 'row', alignItems: 'center' },
  promiseText: { flex: 1 },
  pair: { flexDirection: 'row' },
  half: { flex: 1 },
  legal: { textAlign: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, minHeight: minTapTarget },
});
