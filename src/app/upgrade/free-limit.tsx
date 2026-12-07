import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { PageTitle, TickList, UpgradeLayout, leaveUpgrade } from '@/components/subscription/parts';
import { Button, Note, Text } from '@/components/ui';
import { alwaysFree } from '@/config/subscription';
import { useSubscriptionDemo } from '@/features/subscription/demo';
import { useSubscription } from '@/features/subscription/subscriptionState';
import { useTheme } from '@/theme';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Figma Flow 7: Free limit reached (350:960). */
export default function FreeLimitScreen() {
  const t = useTheme();
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  useSubscriptionDemo(demo);
  const { reflections } = useSubscription();
  const { used, limit } = reflections;
  const progress = limit ? Math.min(1, used / limit) : 1;
  const resets = `Resets ${DAYS[new Date(reflections.resetsAt).getDay()]}`;

  return (
    <UpgradeLayout
      footer={
        <>
          <Button label="See MindBridge+" size="lg" fullWidth onPress={() => router.push('/upgrade')} />
          <Button variant="text" label="Maybe later" fullWidth onPress={leaveUpgrade} />
        </>
      }>
      <View style={[styles.panel, { backgroundColor: t.colors.greenSoft, gap: t.spacing[3] }]}>
        <View style={styles.row} aria-hidden>
          <FlowIcon name="sparkles" color={t.colors.green700} size={16} />
          <Text variant="caption" weight="semiBold" style={{ color: t.colors.green700, letterSpacing: 0.4 }}>
            REFLECTION
          </Text>
        </View>
        <PageTitle>{`You have used your ${limit} free reflections this week`}</PageTitle>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${used} of ${limit} used. ${resets}.`}
          accessibilityValue={{ min: 0, max: limit, now: used }}
          style={{ gap: t.spacing[2] }}>
          <View style={[styles.track, { backgroundColor: t.colors.surface }]}>
            <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: t.colors.green700 }]} />
          </View>
          <View style={styles.between}>
            <Text variant="caption" weight="semiBold">
              {`${used} of ${limit} used`}
            </Text>
            <Text variant="caption" color="inkMuted">
              {resets}
            </Text>
          </View>
        </View>
      </View>

      <TickList title="Always free" items={alwaysFree} />

      <Note icon="info" tone="brand">
        Nothing is lost. Your entries and check-ins stay on your device.
      </Note>
    </UpgradeLayout>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 20, padding: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  between: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
});
