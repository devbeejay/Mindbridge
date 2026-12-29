import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { MoodFace } from '@/components/checkin';
import { FlowIcon } from '@/components/icons/FlowIcon';
import { DayCircle, dayA11y } from '@/components/insights';
import { Button, Card, Text, Touchable } from '@/components/ui';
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
  onDark = false,
}: {
  week: { day: string; status: DayStatus }[];
  streak: number;
  checkedInToday: boolean;
  onPress: () => void;
  /** Inside the dark check-in card on Today. */
  onDark?: boolean;
}) {
  const t = useTheme();
  // Three-letter days need about 40dp each; under 360 wide use one letter.
  const narrow = useWindowDimensions().width < 360;
  const line = weekLine(streak, checkedInToday);
  const done = week.filter((w) => w.status === 'done').length;
  const strong = onDark ? 'onPrimary' : 'ink';
  const muted = onDark ? 'onDarkMuted' : 'inkMuted';
  return (
    <Touchable
      onDark={onDark}
      accessibilityRole="button"
      accessibilityLabel={`This week. ${line}. Checked in on ${done} of the last 7 days. See your streak`}
      onPress={onPress}
      radius={t.radii.md}
      style={{ gap: t.spacing[3] }}>
      <View style={[styles.row, { gap: t.spacing[2] }]}>
        <Text variant="labelStrong" color={strong} style={styles.flex}>
          This week
        </Text>
        <View style={[styles.row, { gap: t.spacing[1] }]}>
          {streak >= 2 ? <FlowIcon name="flame" color={onDark ? t.colors.mint : t.colors.green700} size={16} /> : null}
          <Text variant="caption" color={muted} numberOfLines={1}>
            {line}
          </Text>
          <FlowIcon name="chevronRight" color={t.colors[muted]} size={16} />
        </View>
      </View>
      <View style={styles.week} aria-hidden importantForAccessibility="no-hide-descendants">
        {week.map((w) => (
          <View key={w.day} style={[styles.weekDay, { gap: t.spacing[1] }]} accessibilityLabel={dayA11y(w.day, w.status)}>
            {w.status === 'none' || w.status === 'future' ? (
              // Before the first check-in: a quiet placeholder, never an empty "missed" ring.
              <View style={[styles.placeholder, { backgroundColor: onDark ? t.colors.pine : t.colors.surfaceSunken }]} />
            ) : (
              <DayCircle status={w.status} size={28} check onDark={onDark} />
            )}
            <Text variant="caption" color={w.status === 'today' || w.status === 'done' ? strong : muted} numberOfLines={1}>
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

/** Energy, sleep and workload as short label/value pairs for the summary panel. */
export function detailStats(c: CheckIn) {
  const d = c.detail;
  if (!d) return [];
  return [
    { label: 'Energy', value: energyOptions.find((o) => o.value === d.energy)?.label },
    { label: 'Sleep', value: sleepOptions.find((o) => o.value === d.sleep)?.label },
    { label: 'Workload', value: workloadOptions.find((o) => o.value === d.workload)?.label },
  ].filter((x): x is { label: string; value: string } => !!x.value);
}

/**
 * Today's check-in once saved (redesigned 7 Dec 2026 for even spacing):
 * - header: mood face, "Feeling good" and the time, with "Change" on the right;
 * - detail: one quiet panel of three equal columns (no wrapping tags), the
 *   whole panel opens the detail screen; before detail, one "Add detail" button.
 * Spacing: 16 between blocks, 12 inside the panel, 4 between a label and its value.
 */
export function CheckedInSummary({
  checkIn,
  onChange,
  onDetail,
  onDark = false,
}: {
  checkIn: CheckIn;
  onChange: () => void;
  onDetail: () => void;
  /** Inside the dark check-in card on Today. */
  onDark?: boolean;
}) {
  const t = useTheme();
  const strong = onDark ? 'onPrimary' : 'ink';
  const muted = onDark ? 'onDarkMuted' : 'inkMuted';
  const stats = detailStats(checkIn);
  // Under 360 wide the three columns and "Change" beside the title don't fit:
  // stack the detail as rows and put "Change" under the time.
  const narrow = useWindowDimensions().width < 360;
  const change = (
    <Button
      variant={onDark ? 'textOnDark' : 'text'}
      label="Change"
      accessibilityLabel={`Change today's mood. Now ${moodById[checkIn.mood].label}`}
      onPress={onChange}
      fullWidth={false}
      style={narrow ? styles.start : undefined}
    />
  );
  return (
    <View style={{ gap: t.spacing[4] }}>
      <View style={[styles.row, narrow && styles.top, { gap: t.spacing[3] }]}>
        <MoodFace mood={checkIn.mood} size={narrow ? 40 : 48} />
        <View style={[styles.flex, { gap: t.spacing[0.5] }]}>
          <Text variant="title3" color={strong} accessibilityRole="header">
            {feeling[checkIn.mood]}
          </Text>
          <Text variant="caption" color={muted}>
            {/* Short so it stays on one line beside "Change"; the time never breaks. */}
            {`Today at ${formatTime(checkIn.updatedAt).replace(' ', '\u00a0')}`}
          </Text>
          {narrow ? change : null}
        </View>
        {narrow ? null : change}
      </View>

      {stats.length > 0 ? (
        <Touchable
          accessibilityRole="button"
          accessibilityLabel={`Today's detail: ${detailTags(checkIn).join(', ')}. Edit detail`}
          onPress={onDetail}
          radius={t.radii.md}
          onDark={onDark}
          style={[
            styles.row,
            {
              backgroundColor: onDark ? t.colors.pine : t.colors.surfaceSunken,
              borderRadius: t.radii.md,
              paddingVertical: t.spacing[3],
              paddingLeft: t.spacing[4],
              paddingRight: t.spacing[2],
              gap: t.spacing[2],
            },
          ]}>
          <View style={[styles.flex, narrow ? { gap: t.spacing[1] } : [styles.row, { gap: t.spacing[2] }]]}>
            {stats.map((s) => (
              <View
                key={s.label}
                style={narrow ? [styles.row, styles.between, { gap: t.spacing[2] }] : [styles.flex, { gap: t.spacing[1] }]}>
                <Text variant="caption" color={muted} numberOfLines={1}>
                  {s.label}
                </Text>
                <Text variant="labelStrong" color={strong} numberOfLines={1}>
                  {s.value}
                </Text>
              </View>
            ))}
          </View>
          <FlowIcon name="chevronRight" color={t.colors[muted]} size={20} />
        </Touchable>
      ) : (
        <Button
          variant={onDark ? 'onDark' : 'secondary'}
          label="Add detail"
          accessibilityHint="Energy, sleep and workload. About 20 seconds"
          onPress={onDetail}
        />
      )}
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
    <Card variant="fresh" gap={3}>
      <View style={[styles.row, { gap: t.spacing[2] }]}>
        <View style={[styles.disc, { backgroundColor: t.colors.surface }]}>
          <FlowIcon name="book" color={t.colors.green700} size={20} />
        </View>
        <Text variant="labelStrong" color="green700" accessibilityRole="header">
          Today&apos;s prompt
        </Text>
      </View>
      <Text variant="bodyLg">{prompt}</Text>
      <Button label="Write about it" onPress={onWrite} />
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
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  // Text button under the time: line its label up with the text above.
  start: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  top: { alignItems: 'flex-start' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', flex: 1 },
  placeholder: { width: 28, height: 28, borderRadius: 14 },
  disc: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
