import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { MoodFace } from '@/components/checkin';
import { FlowIcon } from '@/components/icons/FlowIcon';
import { DayCircle, dayA11y } from '@/components/insights';
import { Button, Card, Tag, Text, Touchable } from '@/components/ui';
import { formatTime } from '@/features/checkin/dates';
import { energyOptions, moodById, sleepOptions, workloadOptions } from '@/features/checkin/moods';
import { dateOf, weekdayShort, type DayStatus } from '@/features/insights/compute';
import type { CheckIn } from '@/services/checkins';
import { useTheme } from '@/theme';

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * "Monday, 7 December", or "Mon, 7 Dec" when short (under 360 wide, beside the
 * Get help pill). Fixed English, day first, so it doesn't depend on Intl data.
 */
export function longDay(date = new Date(), short = false) {
  const day = WEEKDAYS[date.getDay()];
  const month = MONTHS[date.getMonth()];
  return short ? `${day.slice(0, 3)}, ${date.getDate()} ${month.slice(0, 3)}` : `${day}, ${date.getDate()} ${month}`;
}

/* -------------------------------------------------------------------------- */
/* This week strip                                                            */
/* -------------------------------------------------------------------------- */

/** One line under the week: what the streak is, with no guilt for gaps. */
export function weekLine(streak: number, checkedInToday: boolean) {
  if (streak >= 2) return `${streak}-day streak`;
  if (streak === 1) return checkedInToday ? 'Day 1. A good start' : 'Check in today to make it 2 days';
  return 'Any day is a good day to start';
}

/**
 * The last seven days as small circles, today last. A quiet sense of rhythm on
 * Home; the full streak and calendar live on Insights. Tapping opens the streak.
 */
export function WeekStrip({
  week,
  streak,
  checkedInToday,
  onPress,
}: {
  week: { day: string; status: DayStatus }[];
  streak: number;
  checkedInToday: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  // Three-letter days need about 40dp each; under 360 wide use one letter.
  const narrow = useWindowDimensions().width < 360;
  const line = weekLine(streak, checkedInToday);
  const done = week.filter((w) => w.status === 'done').length;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`This week. ${line}. Checked in on ${done} of the last 7 days. See your streak`}
      onPress={onPress}
      radius={t.radii.md}
      style={{ gap: t.spacing[3], paddingVertical: t.spacing[1] }}>
      <View style={[styles.row, { gap: t.spacing[2] }]}>
        <Text variant="labelStrong" style={styles.flex}>
          This week
        </Text>
        <View style={[styles.row, { gap: t.spacing[1] }]}>
          {streak >= 2 ? <FlowIcon name="flame" color={t.colors.green700} size={16} /> : null}
          <Text variant="caption" color="inkMuted" numberOfLines={1}>
            {line}
          </Text>
          <FlowIcon name="chevronRight" color={t.colors.inkMuted} size={16} />
        </View>
      </View>
      <View style={styles.week} aria-hidden importantForAccessibility="no-hide-descendants">
        {week.map((w) => (
          <View key={w.day} style={[styles.weekDay, { gap: t.spacing[1] }]} accessibilityLabel={dayA11y(w.day, w.status)}>
            {w.status === 'none' || w.status === 'future' ? (
              // Before the first check-in: a quiet placeholder, never an empty "missed" ring.
              <View style={[styles.placeholder, { backgroundColor: t.colors.surfaceSunken }]} />
            ) : (
              <DayCircle status={w.status} size={28} check />
            )}
            <Text variant="caption" color={w.status === 'today' || w.status === 'done' ? 'ink' : 'inkMuted'} numberOfLines={1}>
              {weekdayShort[dateOf(w.day).getDay()].slice(0, narrow ? 1 : 3)}
            </Text>
          </View>
        ))}
      </View>
    </Touchable>
  );
}

/* -------------------------------------------------------------------------- */
/* Checked in today                                                           */
/* -------------------------------------------------------------------------- */

const feeling: Record<CheckIn['mood'], string> = {
  great: 'Feeling great',
  good: 'Feeling good',
  okay: 'Feeling okay',
  low: 'Feeling low',
  rough: 'Having a rough day',
};

/** Tags for what was added in "Add detail" (energy, sleep, workload). */
export function detailTags(c: CheckIn) {
  const d = c.detail;
  if (!d) return [];
  return [
    energyOptions.find((o) => o.value === d.energy)?.tag,
    sleepOptions.find((o) => o.value === d.sleep)?.tag,
    workloadOptions.find((o) => o.value === d.workload)?.tag,
  ].filter((x): x is string => !!x);
}

/**
 * Today's check-in once saved: the mood is the hero, adding detail is the next
 * step, and changing the mood is a quiet correction link.
 */
export function CheckedInSummary({
  checkIn,
  onChange,
  onDetail,
}: {
  checkIn: CheckIn;
  onChange: () => void;
  onDetail: () => void;
}) {
  const t = useTheme();
  const tags = detailTags(checkIn);
  const hasDetail = !!checkIn.detail;
  return (
    <View style={{ gap: t.spacing[3] }}>
      <View style={[styles.row, { gap: t.spacing[3] }]}>
        <MoodFace mood={checkIn.mood} size={56} />
        <View style={styles.flex}>
          <Text variant="title3" accessibilityRole="header">
            {feeling[checkIn.mood]}
          </Text>
          <Text variant="caption" color="inkMuted">
            {`Checked in at ${formatTime(checkIn.updatedAt)}`}
          </Text>
        </View>
      </View>
      {tags.length > 0 && (
        <View style={[styles.row, styles.wrap, { gap: t.spacing[2] }]}>
          {tags.map((label) => (
            <Tag key={label} label={label} tone="neutral" />
          ))}
        </View>
      )}
      <View style={[styles.row, styles.wrap, { gap: t.spacing[2] }]}>
        <Button
          variant={hasDetail ? 'soft' : 'secondary'}
          label={hasDetail ? 'Edit detail' : 'Add detail'}
          accessibilityHint={hasDetail ? undefined : 'Energy, sleep and workload. About 20 seconds'}
          onPress={onDetail}
          fullWidth={false}
          style={styles.grow}
        />
        <Button
          variant="text"
          label="Change mood"
          accessibilityLabel={`Change today's mood. Now ${moodById[checkIn.mood].label}`}
          onPress={onChange}
          fullWidth={false}
        />
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Today's journal prompt                                                     */
/* -------------------------------------------------------------------------- */

/** The day's CBT prompt as a card you can act on straight from Home. */
export function PromptCard({ prompt, onWrite }: { prompt: string; onWrite: () => void }) {
  const t = useTheme();
  return (
    <Card gap={3}>
      <View style={[styles.row, { gap: t.spacing[2] }]}>
        <View style={[styles.disc, { backgroundColor: t.colors.greenSoft }]}>
          <FlowIcon name="book" color={t.colors.green700} size={20} />
        </View>
        <Text variant="labelStrong" color="green700" accessibilityRole="header">
          Today&apos;s prompt
        </Text>
      </View>
      <Text variant="bodyLg">{prompt}</Text>
      <Button variant="secondary" label="Write about it" onPress={onWrite} />
      <Text variant="caption" color="inkMuted">
        Private to you. Works offline.
      </Text>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Section heading                                                            */
/* -------------------------------------------------------------------------- */

export function SectionTitle({ children, sub }: { children: string; sub?: string }) {
  return (
    <View>
      <Text variant="title3" accessibilityRole="header">
        {children}
      </Text>
      {sub ? <Text color="inkMuted">{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', flex: 1 },
  placeholder: { width: 28, height: 28, borderRadius: 14 },
  disc: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
