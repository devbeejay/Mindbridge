import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AccountIcon } from '@/components/account/AccountIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, GetHelpButton, HeroBadge, Note } from '@/components/ui';
import { useTheme } from '@/theme';

/** Figma: Flow 8 / Signed out. Get help stays reachable without an account. */
export default function SignedOutScreen() {
  const t = useTheme();
  return (
    <OnboardingLayout
      showBack={false}
      headerRight={<GetHelpButton />}
      gap={22}
      footer={
        <>
          <Button label="Sign in" onPress={() => router.replace('/onboarding/sign-in')} />
          <Button variant="secondary" label="Create an account" onPress={() => router.replace('/onboarding/sign-up')} />
        </>
      }>
      <View style={styles.spacer} />
      <HeroBadge icon={<AccountIcon name="signOut" color={t.colors.onPrimary} size={32} />} />
      <ScreenTitle title="You're signed out" subtitle="Take care of yourself. MindBridge is here when you want to come back." />
      <Note icon="info">Get help and helpline numbers work without signing in, even offline.</Note>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({ spacer: { height: 8 } });
