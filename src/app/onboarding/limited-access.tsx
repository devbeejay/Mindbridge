import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ListRow, OnboardingLayout } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { colors } from '@/theme';

/**
 * Figma: Flow 1 / Waiting for consent · limited access (443:1055).
 *
 * TODO(Flow 4): breathing and grounding rows open the Breathe tab for now.
 * Once Flow 4 exists they should open the exercise list directly, without
 * unlocking the rest of the tabs.
 */
export default function LimitedAccessScreen() {
  return (
    <OnboardingLayout showBack={false} gap={14}>
      {/* Figma: 26px bold. */}
      <Text variant="h5" weight="bold" style={styles.title} accessibilityRole="header">
        While you wait
      </Text>
      <Text variant="body2" style={{ color: colors.text }}>
        Your guardian hasn&apos;t approved yet. You can use these tools now. Your journal and insights unlock after
        approval.
      </Text>
      <ListRow
        icon="wind"
        title="Breathing exercises"
        subtitle="Calm your body in 1 to 5 minutes"
        onPress={() => router.push('/breathe')}
      />
      <ListRow
        icon="anchor"
        title="Grounding"
        subtitle="5-4-3-2-1, body scan and more"
        onPress={() => router.push('/breathe')}
      />
      <ListRow
        tone="help"
        icon="heart"
        title="Need help now?"
        subtitle="Free support, any time"
        onPress={() => router.push('/need-help')}
      />
      <Text variant="label2" weight="semiBold" color="textMuted">
        Unlocks after approval
      </Text>
      <View style={styles.locked}>
        <ListRow tone="locked" icon="lock" title="Journal" subtitle="Your private writing space" />
        <ListRow tone="locked" icon="lock" title="Insights" subtitle="Trends from your check-ins" />
      </View>
      <Button
        label="Back to approval status"
        variant="secondary"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/onboarding/guardian-status'))}
      />
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 26, lineHeight: 32 },
  locked: { gap: 14 },
});
