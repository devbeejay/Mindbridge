import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, CardDivider, HeroBadge, Note, Text } from '@/components/ui';
import { authService } from '@/services/auth';
import { colors } from '@/theme';

const items: { icon: FlowIconName; title: string; body: string; ok: boolean }[] = [
  { icon: 'check', title: 'Check in, journal and breathe', body: 'Everything you need day to day works.', ok: true },
  { icon: 'check', title: 'No name, email or number', body: 'We only keep a random ID for this phone.', ok: true },
  {
    icon: 'info',
    title: 'Only on this phone',
    body: 'No backup. If you delete the app or lose the phone, your entries go with it.',
    ok: false,
  },
];

/**
 * Anonymous mode. Figma only has the "Stay anonymous" button; this screen is
 * the gap check's missing anonymous path (PRD v1.2: use without an account,
 * with a path to a full account later).
 */
export default function AnonymousScreen() {
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      await authService.signInAnonymously();
      router.replace('/onboarding/consent');
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingLayout
      footer={
        <>
          <Button label="Continue anonymously" loading={busy} disabled={busy} onPress={start} />
          <Button label="Create an account instead" variant="soft" disabled={busy} onPress={() => router.back()} />
        </>
      }>
      <HeroBadge icon="eyeSlash" badge="tint" height={96} />
      <ScreenTitle
        title="Stay anonymous"
        subtitle="Use MindBridge without telling us who you are. We won&apos;t know your name, email or number."
      />
      <Card padding={4} gap={4}>
        {items.map((item, i) => (
          <View key={item.title}>
            {i > 0 && <CardDivider />}
            <View style={[styles.item, i > 0 && styles.itemSpaced]}>
              <View style={[styles.dot, { backgroundColor: item.ok ? colors.primary : colors.surfaceMuted }]}>
                <FlowIcon name={item.icon} size={14} color={item.ok ? undefined : colors.textMuted} />
              </View>
              <View style={styles.text}>
                <Text variant="label1" weight="semiBold" style={{ color: colors.heading }}>
                  {item.title}
                </Text>
                <Text variant="label3" color="textMuted">
                  {item.body}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </Card>
      <Note icon="shieldCheck">You can turn this into a full account any time from Profile, and keep everything.</Note>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  itemSpaced: { paddingTop: 18 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
