import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InsightsIcon, PatternNote, StreakCalendar } from '@/components/insights';
import { StatePanel, SubHeader } from '@/components/journal';
import { ContentColumn } from '@/components/layout';
import { Button, GetHelpButton, Note, Text } from '@/components/ui';
import { dayKey } from '@/features/checkin/dates';
import { longestStreak, streakLength } from '@/features/insights/compute';
import { setInsightsDemo, type InsightsDemo } from '@/features/insights/source';
import { useInsightsData } from '@/features/insights/useInsightsData';
import { useLayout } from '@/hooks/useLayout';
import { isPreviewBuild } from '@/services/journal';
import { scaleHeading, useTheme } from '@/theme';

/** Figma Flow 5: Streak detail (351:963). */
export default function StreakDetailScreen() {
  const t = useTheme();
  const layout = useLayout();
  const { status, data, reload } = useInsightsData();
  const today = dayKey();

  // Preview builds: /insights/streak?demo=sample shows example data (see features/insights/source.ts).
  const { demo } = useLocalSearchParams<{ demo?: InsightsDemo }>();
  useEffect(() => {
    if (!isPreviewBuild || !demo) return;
    setInsightsDemo(demo);
    reload();
  }, [demo, reload]);
  const days = useMemo(() => new Set((data?.checkIns ?? []).map((c) => c.day)), [data]);
  const firstDay = useMemo(() => [...days].sort()[0] ?? null, [days]);
  const streak = streakLength(days, today);
  const longest = longestStreak(days);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/insights'));
  const big = scaleHeading(40, layout);

  let body: React.ReactNode = null;
  if (status === 'error' && !data) {
    body = (
      <StatePanel
        icon="wifiOff"
        tone="warning"
        title="Couldn't load your streak"
        body="Your check-ins are safe on this device. Try again in a moment."
        primary={{ label: 'Try again', onPress: reload }}
        secondary={{ label: 'Back to Insights', onPress: back }}
      />
    );
  } else if (data) {
    body = (
      <>
        <View
          accessible
          accessibilityLabel={`Current streak ${streak} ${streak === 1 ? 'day' : 'days'}. Longest streak ${longest} ${longest === 1 ? 'day' : 'days'}.`}
          style={[styles.hero, { backgroundColor: t.colors.greenSoft, gap: t.spacing[2], borderRadius: t.radii.xl }, t.mode === 'highContrast' && { borderWidth: 1, borderColor: t.colors.border }]}>
          <View style={[styles.disc, { backgroundColor: t.colors.green700 }]}>
            <InsightsIcon name="flame" color={t.colors.mint} />
          </View>
          <Text weight="bold" style={{ fontSize: big, lineHeight: Math.round(big * 1.2) }}>
            {`${streak} ${streak === 1 ? 'day' : 'days'}`}
          </Text>
          <Text color="inkMuted" style={styles.center}>
            {streak > 0 && streak >= longest
              ? 'This is your longest streak so far'
              : longest > 0
                ? `Your longest streak is ${longest} ${longest === 1 ? 'day' : 'days'}`
                : 'Check in today to start your first streak'}
          </Text>
        </View>
        <StreakCalendar done={days} firstDay={firstDay} today={today} />
        <PatternNote>Missed days are just empty circles. There is no penalty, and a 90-second check-in always counts.</PatternNote>
        <View style={styles.spacer} />
        {days.has(today) ? (
          <Note icon="checkGreen" tone="success">
            {"You've checked in today."}
          </Note>
        ) : (
          <Button label="Check in now" size="lg" onPress={() => router.navigate('/')} />
        )}
      </>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.grow}>
        <ContentColumn grow style={{ gap: t.spacing[4], paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6], paddingBottom: t.spacing[4] }}>
          <SubHeader title="Your streak" onBack={back} right={<GetHelpButton />} />
          {body}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  hero: { alignItems: 'center', padding: 24 },
  disc: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  spacer: { flexGrow: 1 },
});
