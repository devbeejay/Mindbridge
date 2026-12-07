import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle, Wordmark } from '@/components/onboarding';
import { Button, Divider, InlineError, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { authErrorMessage, isNetworkError, routeAfterAuth } from '@/features/onboarding/flow';
import { authService, type AuthUser } from '@/services/auth';
import { colors, radius, space } from '@/theme';

const trustPills: { icon: FlowIconName; label: string }[] = [
  { icon: 'pillShield', label: 'Encrypted' },
  { icon: 'pillEyeOff', label: 'Anonymous' },
  // "NDPA-safe" in Figma is a compliance claim that needs legal sign-off first.
  { icon: 'pillCheck', label: 'Delete any time' },
];

/** Figma: Flow 1 / Sign up, "Create your safe space" (107:47360). */
export default function SignUpScreen() {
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

  return (
    <OnboardingLayout showBack={false} gap={space.base}>
      <Wordmark />
      <View style={styles.body}>
        <View style={styles.titleSection}>
          {/* Figma copy is "begin no pressure"; a comma is added. */}
          <ScreenTitle title="Create your safe space" subtitle="Choose how you'd like to begin, no pressure." />
          <View style={styles.pills}>
            {trustPills.map((p) => (
              <View key={p.label} style={styles.pill}>
                <FlowIcon name={p.icon} size={14} />
                {/* Figma: label-3 (12px) semibold; raised to the 16sp floor. */}
                <Text variant="label3" weight="semiBold" color="textMuted" numberOfLines={1} style={styles.pillText}>
                  {p.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.buttons}>
            <Button
              label="Continue with Google"
              icon={<FlowIcon name="google" />}
              loading={busy === 'google'}
              disabled={!!busy}
              onPress={() => sso('google')}
            />
            <Button
              label="Continue with Apple"
              variant="dark"
              icon={<FlowIcon name="apple" />}
              loading={busy === 'apple'}
              disabled={!!busy}
              onPress={() => sso('apple')}
            />
            <Button
              label="Continue with email"
              variant="outline"
              icon={<FlowIcon name="envelope" />}
              disabled={!!busy}
              onPress={() => router.push({ pathname: '/onboarding/sign-in', params: { mode: 'create', method: 'email' } })}
            />
            {/* Phone sign-up is not drawn on this screen, but "no connection" shows it. Same style as email. */}
            <Button
              label="Continue with phone number"
              variant="outline"
              icon={<FlowIcon name="phone" />}
              disabled={!!busy}
              onPress={() => router.push({ pathname: '/onboarding/sign-in', params: { mode: 'create', method: 'phone' } })}
            />
          </View>
          {error ? <InlineError message={error} /> : null}

          <Divider label="or stay private" />

          <View style={styles.anon}>
            <Button
              label="Stay anonymous"
              variant="dashed"
              icon={<FlowIcon name="eyeSlash" />}
              disabled={!!busy}
              onPress={() => router.push('/onboarding/anonymous')}
            />
            {/* Figma: 12px; raised to the 16sp floor. Links open the policy screens once they exist.
                Figma's "Your data never leaves Nigeria" waits on the hosting-region decision. */}
            <Text variant="body4" style={styles.legal}>
              By continuing you agree to our <Text variant="body4" style={styles.legalLink}>Terms</Text> and{' '}
              <Text variant="body4" style={styles.legalLink}>Privacy Policy</Text>. Your journal and check-ins
              are encrypted on this phone.
            </Text>
          </View>
        </View>

        <Button
          label="I already have an account"
          variant="secondary"
          disabled={!!busy}
          onPress={() => router.push({ pathname: '/onboarding/sign-in', params: { mode: 'signin', method: 'phone' } })}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.xl3 },
  titleSection: { gap: space.base },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(191,254,226,0.2)',
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    flexGrow: 1,
  },
  pillText: { flexShrink: 1 },
  section: { gap: space.base },
  buttons: { gap: space.sm },
  anon: { gap: space.sm },
  legal: { color: colors.placeholder, textAlign: 'center', borderRadius: radius.none },
  legalLink: { color: colors.primary },
});
