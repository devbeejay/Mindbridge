import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  InsightsIcon,
  InsightsSkeleton,
  LockedTrend,
  MoodChart,
  PatternNote,
  StatTile,
  StreakCard,
  WarmUpCard,
} from '@/components/insights';
import { StatePanel } from '@/components/journal';
import { Columns, ContentColumn } from '@/components/layout';
import { Button, Card, GetHelpButton, Note, SegmentedControl, Text, useDelayedFlag } from '@/components/ui';
import { dayKey } from '@/features/checkin/dates';
import {
  buildTimeline,
  chartDescription,
  changeLabel,
  dayStatus,
  inRange,
  lastSevenDays,
  moodWord,
  patternLine,
  streakLength,
  summarize,
  WARM_UP_CHECKINS,
} from '@/features/insights/compute';
import { setInsightsDemo, type InsightsDemo } from '@/features/insights/source';
import { ALL_TRENDS, FREE_TRENDS, setStandInTrendAccess, type TrendRange } from '@/features/insights/access';
import { useInsightsData, useTrendAccess } from '@/features/insights/useInsightsData';
import { useLayout } from '@/hooks/useLayout';
import { isPreviewBuild } from '@/services/journal';
import { scaleHeading, useTheme } from '@/theme';

const RANGES: { value: `${TrendRange}`; label: string; accessibilityLabel: string }[] = [
  { value: '7', label: '7 days', accessibilityLabel: 'Last 7 days' },
  { value: '30', label: '30 days', accessibilityLabel: 'Last 30 days' },
  { value: '90', label: '90 days', accessibilityLabel: 'Last 90 days' },
];

/**
 * Insights tab. Figma Flow 5: "Insights · first week" (375:1008) and
 * "Insights (30 days, streak)" (351:835). The burnout risk and trigger
 * analysis screens are not in Phase 1 (PRD v1.2), so the "habit patterns"
 * link to them is left out.
 */
export default function InsightsScreen() {
  const t = useTheme();
  const layout = useLayout();
  const { status, data, reload } = useInsightsData();
  const { access, openUpgrade } = useTrendAccess();
  const [rangeKey, setRangeKey] = useState<`${TrendRange}`>('7');
  const range = Number(rangeKey) as TrendRange;
  const showSkeleton = useDelayedFlag(status === 'loading' && !data, t.motion.spinnerDelay);

  // Preview builds: /insights?demo=firstweek|sample|loading|error|live&plan=free|plus
  const { demo, plan } = useLocalSearchParams<{ demo?: InsightsDemo; plan?: 'free' | 'plus' }>();
  useEffect(() => {
    if (!isPreviewBuild) return;
    if (plan) setStandInTrendAccess(plan === 'plus' ? ALL_TRENDS : FREE_TRENDS);
    if (demo) {
      setInsightsDemo(demo);
      reload();
    }
  }, [demo, plan, reload]);

  const today = dayKey();
  const checkIns = useMemo(() => data?.checkIns ?? [], [data]);
  const days = useMemo(() => new Set(checkIns.map((c) => c.day)), [checkIns]);
  const firstDay = useMemo(() => (checkIns.length ? checkIns.reduce((m, c) => (c.day < m ? c.day : m), checkIns[0].day) : null), [checkIns]);
  const summary = useMemo(() => summarize(checkIns, data?.entries ?? [], range, today), [checkIns, data, range, today]);
  const timeline = useMemo(() => buildTimeline(checkIns, range, today), [checkIns, range, today]);
  const streak = streakLength(days, today);
  const week = lastSevenDays(today).map((day) => ({ day, status: dayStatus(day, days, firstDay, today) }));
  const checkedInToday = days.has(today);
  const warmingUp = checkIns.length < WARM_UP_CHECKINS;
  const locked = !access.trendRanges.includes(range);
  const exercises = data?.exerciseDays ? data.exerciseDays.filter((d) => inRange(d, summary.from, today)).length : null;

  const titleSize = scaleHeading(layout.width < 380 ? 24 : 28, layout);
  const checkIn = () => router.navigate('/');

  const checkInAction = checkedInToday ? (
    <Note icon="checkGreen" tone="success">
      {"You've checked in today. Your chart updates with each check-in."}
    </Note>
  ) : (
    <Button label="Check in now" size="lg" onPress={checkIn} />
  );

  let body: React.ReactNode;
  if (status === 'error' && !data) {
    body = (
      <StatePanel
        icon="wifiOff"
        tone="warning"
        title="Couldn't load your insights"
        body="Your check-ins are safe on this phone. Try again in a moment."
        primary={{ label: 'Try again', onPress: reload }}
        secondary={{ label: 'Check in now', onPress: checkIn }}
      />
    );
  } else if (!data) {
    body = (
      <View accessible accessibilityLabel="Loading your insights" aria-busy style={{ gap: t.spacing[4] }}>
        {showSkeleton && <InsightsSkeleton />}
      </View>
    );
  } else if (warmingUp && !locked) {
    body = (
      <>
        <WarmUpCard count={checkIns.length} />
        {checkInAction}
      </>
    );
  } else {
    const pattern = patternLine(summary);
    const chartCard = locked ? (
      <LockedTrend range={range} onUpgrade={openUpgrade} />
    ) : (
      <Card gap={2}>
        <Text variant="caption" weight="semiBold" color="inkMuted" style={styles.overline}>
          {`MOOD, LAST ${range} DAYS`}
        </Text>
        {summary.averageMood ? (
          <View style={[styles.row, styles.wrap, { gap: t.spacing[3] }]}>
            <Text variant="title1" accessibilityRole="header">
              {moodWord[summary.averageMood]}
            </Text>
            {summary.change != null && (
              <View style={[styles.row, { gap: t.spacing[1] }]}>
                <InsightsIcon name="trend" color={t.colors.green600} flip={summary.change < 0} />
                <Text variant="caption" color={summary.change < 0 ? 'inkMuted' : 'green600'}>
                  {changeLabel(summary.change, range)}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <Text variant="title3">{`No check-ins in the last ${range} days`}</Text>
        )}
        <MoodChart points={timeline} description={chartDescription(summary)} />
      </Card>
    );
    const stats = (
      <View style={[styles.row, { gap: t.spacing[3], alignItems: 'stretch' }]}>
        <StatTile value={summary.checkInCount} label="Check-ins" />
        {exercises != null && <StatTile value={exercises} label="Breathing" />}
        <StatTile value={summary.journalCount} label="Journal" />
      </View>
    );
    const streakCard = <StreakCard streak={streak} week={week} onPress={() => router.push('/insights/streak')} />;
    body = (
      <Columns columns={{ mobile: 1, desktop: 2 }} gap={t.spacing[4]} stretch={false}>
        <View style={{ gap: t.spacing[4] }}>
          {layout.device !== 'desktop' && streakCard}
          {chartCard}
          {pattern && !locked && <PatternNote>{pattern}</PatternNote>}
        </View>
        <View style={{ gap: t.spacing[4] }}>
          {layout.device === 'desktop' && streakCard}
          {!locked && stats}
          {!checkedInToday && checkInAction}
        </View>
      </Columns>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          size={layout.device === 'desktop' ? 'wide' : 'reading'}
          style={[styles.body, { gap: t.spacing[4], paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6] }]}>
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              weight="bold"
              style={{ fontSize: titleSize, lineHeight: Math.round(titleSize * 1.25) }}>
              Insights
            </Text>
          </View>
          <SegmentedControl
            accessibilityLabel="Show mood for"
            options={RANGES.map((r) => ({
              ...r,
              accessibilityLabel: access.trendRanges.includes(Number(r.value) as TrendRange)
                ? r.accessibilityLabel
                : `${r.accessibilityLabel}, MindBridge+`,
            }))}
            value={rangeKey}
            onChange={setRangeKey}
          />
          {status === 'error' && data && (
            <Note icon="alert" tone="warning" actionLabel="Try again" onPress={reload} live>
              {"Couldn't refresh. Showing what was loaded before."}
            </Note>
          )}
          {body}
        </ContentColumn>
      </ScrollView>
      <View style={[styles.help, { right: layout.margin, bottom: t.spacing[3] }]} pointerEvents="box-none">
        <GetHelpButton floating />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  // Room under the last card so the floating Get help never covers it.
  body: { paddingBottom: 96 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  overline: { letterSpacing: 0.4 },
  help: { position: 'absolute' },
});
