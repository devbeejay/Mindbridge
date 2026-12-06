import { router } from 'expo-router';
import { useState } from 'react';

import { OnboardingLayout } from '@/components/onboarding';
import { Button, HeroBadge, ListRow, Note, Text } from '@/components/ui';
import { colors } from '@/theme';

/** Figma: Flow 1 / Age check · under 16 (443:1107). */
export default function UnderSixteenScreen() {
  const [notify, setNotify] = useState(false);

  return (
    <OnboardingLayout gap={14}>
      <HeroBadge icon="shieldLarge" badge="none" />
      <Text variant="h5" weight="bold" style={{ color: colors.text }} accessibilityRole="header">
        MindBridge is for ages 16 and up
      </Text>
      <Text variant="body2" style={{ color: colors.text }}>
        From 16 we need a parent or guardian&apos;s approval, and we can&apos;t offer that for under 16 yet. This is
        about keeping your information safe. You haven&apos;t done anything wrong.
      </Text>
      <ListRow
        tone="help"
        icon="heart"
        title="Talk to someone now"
        subtitle="Free helplines, any time"
        onPress={() => router.push('/need-help')}
      />
      {notify ? (
        // No contact details are collected from under-16s, so this is a local note only.
        <Note icon="shieldCheck" tone="brand">
          Thanks. Check back with a parent or guardian when you turn 16.
        </Note>
      ) : (
        <Button label="Tell me when it's available" variant="secondary" onPress={() => setNotify(true)} />
      )}
    </OnboardingLayout>
  );
}
