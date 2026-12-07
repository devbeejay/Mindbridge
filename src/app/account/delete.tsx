import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountIcon } from '@/components/account/AccountIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, CardDivider, Checkbox, HeroBadge, InlineError, Note, Text } from '@/components/ui';
import { formatLongDate } from '@/features/account/format';
import { backToProfile } from '@/features/account/navigation';
import { useAccountActions } from '@/features/account/useAccountActions';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { addDays, PURGE_DAYS, RECOVERY_DAYS } from '@/services/account';
import { space, useTheme } from '@/theme';

/**
 * Figma: Flow 8 / Delete account, with the 14-day recovery window
 * (PRD v1.2: full deletion within 30 days of the request).
 * Anonymous accounts cannot sign back in, so for them deletion is immediate
 * and the screen says so.
 */
export default function DeleteAccountScreen() {
  const t = useTheme();
  const { user } = useOnboarding();
  const { deleteAccount } = useAccountActions();
  const anonymous = !!user?.isAnonymous;
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const today = new Date().toISOString();
  const recoverUntil = formatLongDate(addDays(today, RECOVERY_DAYS));
  const purgeBy = formatLongDate(addDays(today, PURGE_DAYS));

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      const request = await deleteAccount();
      router.replace({
        pathname: '/account/deleted',
        params: { recoverUntil: request.recoverUntil ?? '', purgeBy: request.purgeBy },
      });
    } catch {
      setError("We couldn't delete your account. Nothing has changed. Please try again.");
      setBusy(false);
    }
  };

  const steps = anonymous
    ? [
        { when: 'Today', what: 'Your check-ins, journal and settings are deleted from this phone. This cannot be undone.' },
      ]
    : [
        { when: 'Today', what: "You're signed out and your data is removed from this phone." },
        { when: `Until ${recoverUntil}`, what: 'Changed your mind? Sign back in and everything comes back.' },
        { when: `By ${purgeBy}`, what: 'Everything is permanently deleted from our servers.' },
      ];

  return (
    <OnboardingLayout
      onBack={backToProfile}
      gap={22}
      footer={
        <>
          <Button
            variant="danger"
            label="Delete my account"
            disabled={!understood}
            loading={busy}
            loadingLabel="Deleting…"
            onPress={confirm}
          />
          <Button variant="text" label="Keep my account" onPress={backToProfile} style={styles.center} />
        </>
      }>
      <HeroBadge icon={<AccountIcon name="trash" color={t.colors.onPrimary} size={32} />} tone="danger" />
      <ScreenTitle
        title="Delete your account"
        subtitle={
          anonymous
            ? 'This deletes everything you have saved in MindBridge.'
            : `You have ${RECOVERY_DAYS} days to change your mind.`
        }
      />

      <Card padding={0}>
        {steps.map((s, i) => (
          <View key={s.when}>
            {i > 0 && <CardDivider />}
            <View style={styles.step}>
              <Text variant="labelStrong" color="pine">
                {s.when}
              </Text>
              <Text variant="caption" color="inkMuted">
                {s.what}
              </Text>
            </View>
          </View>
        ))}
      </Card>

      <Note icon={<AccountIcon name="download" color={t.colors.green700} />} actionLabel="Export my data" onPress={() => router.push('/account/export')}>
        Want a copy first?
      </Note>

      <Checkbox
        checked={understood}
        onChange={setUnderstood}
        label={anonymous ? 'I understand this cannot be undone' : `I understand my data is deleted for good after ${RECOVERY_DAYS} days`}
      />
      {error ? <InlineError message={error} /> : null}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
  step: { padding: space.base, gap: 2 },
});
