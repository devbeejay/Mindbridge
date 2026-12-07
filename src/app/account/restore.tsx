import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, HeroBadge, InlineError, Note } from '@/components/ui';
import { formatLongDate } from '@/features/account/format';
import { useAccountActions } from '@/features/account/useAccountActions';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { accountService, type DeletionRequest } from '@/services/account';
import { authService } from '@/services/auth';

/**
 * Flow 8 / Restore account: signing in during the 14-day recovery window.
 * Shown by the sign-in flow when the account has a pending deletion.
 */
export default function RestoreScreen() {
  const { user, reset } = useOnboarding();
  const { restoreAccount } = useAccountActions();
  const [request, setRequest] = useState<DeletionRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) accountService.findPendingDeletion(user).then(setRequest, () => {});
  }, [user]);

  const restore = async () => {
    setBusy(true);
    setError('');
    try {
      await restoreAccount();
      router.replace('/');
    } catch {
      setError("We couldn't restore your account. Please try again.");
      setBusy(false);
    }
  };

  const keepDeleting = async () => {
    await authService.signOut();
    reset();
    router.replace('/account/signed-out');
  };

  return (
    <OnboardingLayout
      showBack={false}
      gap={22}
      footer={
        <>
          <Button label="Restore my account" loading={busy} loadingLabel="Restoring…" onPress={restore} />
          <Button variant="text" label="Keep it deleted" onPress={keepDeleting} style={styles.center} />
        </>
      }>
      <HeroBadge icon="refresh" badge="tint" />
      <ScreenTitle
        title="Welcome back"
        subtitle={
          request?.recoverUntil
            ? `Your account is set to be deleted on ${formatLongDate(request.recoverUntil)}. Restore it and everything comes back as it was.`
            : 'Your account is set to be deleted. Restore it and everything comes back as it was.'
        }
      />
      <Note icon="info">{"If you keep it deleted, you'll be signed out and nothing changes."}</Note>
      {error ? <InlineError message={error} /> : null}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({ center: { alignSelf: 'center' } });
