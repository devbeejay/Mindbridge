import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AccountIcon } from '@/components/account/AccountIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, HeroBadge, InlineError, Note, SwitchRow } from '@/components/ui';
import { backToProfile } from '@/features/account/navigation';
import { useAccountActions } from '@/features/account/useAccountActions';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useTheme } from '@/theme';

/**
 * Flow 8 / Sign-out confirmation (missing in Figma).
 * Entries are only on this phone until sync exists, so the choice to remove
 * them is explicit and off by default. Anonymous accounts cannot sign back
 * in, so signing out removes their data and the screen says so first.
 */
export default function SignOutScreen() {
  const t = useTheme();
  const { user } = useOnboarding();
  const { signOut } = useAccountActions();
  const anonymous = !!user?.isAnonymous;
  const [removeData, setRemoveData] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await signOut({ removeData: anonymous || removeData });
      router.replace('/account/signed-out');
    } catch {
      setError("We couldn't sign you out. Please try again.");
      setBusy(false);
    }
  };

  return (
    <OnboardingLayout
      onBack={backToProfile}
      gap={22}
      footer={
        <>
          <Button
            variant={anonymous ? 'danger' : 'primary'}
            label={anonymous ? 'Sign out and remove my data' : 'Sign out'}
            loading={busy}
            loadingLabel="Signing out…"
            onPress={confirm}
          />
          <Button variant="text" label="Stay signed in" onPress={backToProfile} style={styles.center} />
        </>
      }>
      <HeroBadge icon={<AccountIcon name="signOut" color={t.colors.green700} size={32} />} badge="tint" />
      <ScreenTitle
        title="Sign out of MindBridge?"
        subtitle={
          anonymous
            ? "You're using MindBridge without an account, so there is no way to sign back in to this one."
            : 'You can sign back in any time with the same details.'
        }
      />
      {anonymous ? (
        <>
          <Note icon="alert" tone="danger">
            Your check-ins and journal will be removed from this phone and can’t be brought back.
          </Note>
          <Button variant="secondary" label="Export my data first" onPress={() => router.push('/account/export')} />
        </>
      ) : (
        <>
          <Card padding={0}>
            <SwitchRow
              title="Remove my data from this phone"
              description="Good for shared phones. Export first if you want a copy"
              value={removeData}
              onValueChange={setRemoveData}
            />
          </Card>
          <Note icon="info">
            {removeData
              ? 'Your check-ins and journal will be removed from this phone. They are not backed up yet, so export first if you want to keep them.'
              : 'Your check-ins and journal stay on this phone. Anyone who signs in here next could see them.'}
          </Note>
        </>
      )}
      {error ? <InlineError message={error} /> : null}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({ center: { alignSelf: 'center' } });
