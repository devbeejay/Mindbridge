import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { MoodFace } from '@/components/checkin';
import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { Button, Card, Text, Touchable } from '@/components/ui';
import { formatTime } from '@/features/checkin/dates';
import { energyOptions, moodById, sleepOptions, workloadOptions } from '@/features/checkin/moods';
import { dateOf, moodWord, weekdayLong, weekdayShort, type DayStatus } from '@/features/insights/compute';
import type { CheckIn, MoodId } from '@/services/checkins';
import { useTheme } from '@/theme';

import { useTight } from './useTight';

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

const WEEK_FACE = 32;

/* -------------------------------------------------------------------------- */
/* This week strip                                                            */
/* -------------------------------------------------------------------------- */

/** One line under the week: what the streak is, with no guilt for gaps. */
export function weekLine(streak: number, checkedInToday: boolean) {
  if (streak >= 2) return `${streak}-day streak`;
  if (streak === 1) return checkedInToday ? 'Day 1. A good start' : 'Check in today to make it 2 days';
  return 'Any day is a good day to start';
}

export type WeekDay = { day: string; status: DayStatus; mood?: MoodId };

/** The moods the strip shows as faces, in words: "Monday good, Tuesday great". */
export function weekMoods(week: WeekDay[]) {
  return week
    .filter((w) => w.mood)
    .map((w) => `${weekdayLong[dateOf(w.day).getDay()]} ${moodWord[w.mood!].toLowerCase()}`)
    .join(', ');
}

/**
 * The last seven days, today last, each with that day's mood face. Days
 * without a check-in are a small dot, whatever the reason, so a new or gappy
 * week never looks like a row of misses. Tapping opens the streak on Insights.
 */
export function WeekStrip({
  week,
  streak,
  checkedInToday,
  onPress,
  onDark = false,
}: {
  week: WeekDay[];
  streak: number;
  checkedInToday: boolean;
  onPress: () => void;
  /** Inside the dark check-in card on Today. */
  onDark?: boolean;
}) {
  const t = useTheme();
  // Three-letter days need about 40dp each; under 360 wide use one letter.
  const narrow = useTight();
  const line = weekLine(streak, checkedInToday);
  const done = week.filter((w) => w.status === 'done').length;
  const moods = weekMoods(week);
  const strong = onDark ? 'onPrimary' : 'ink';
  const muted = onDark ? 'onDarkMuted' : 'inkMuted';
  return (
    <Touchable
      onDark={onDark}
      accessibilityRole="button"
      accessibilityLabel={`This week. ${line}. Checked in on ${done} of the last 7 days${moods ? `: ${moods}` : ''}. See your streak`}
      onPress={onPress}
      radius={t.radii.md}
      style={{ gap: t.spacing[3] }}>
      <View style={[styles.row, { gap: t.spacing[2] }]}>
        <Text variant="labelStrong" color={strong} style={styles.flex}>
          This week
        </Text>
        <View style={[styles.row, styles.shrink, { gap: t.spacing[1] }]}>
          {streak >= 2 ? <FlowIcon name="flame" color={onDark ? t.colors.mint : t.colors.green700} size={16} /> : null}
          <Text variant="caption" color={muted} style={styles.shrink}>
            {line}
          </Text>
          <FlowIcon name="chevronRight" color={t.colors[muted]} size={16} />
        </View>
      </View>
      <View style={styles.week} aria-hidden importantForAccessibility="no-hide-descendants">
        {week.map((w, i) => {
          const isToday = i === week.length - 1;
          return (
            <View
              key={w.day}
              style={[
                styles.weekDay,
                { gap: t.spacing[1], paddingVertical: t.spacing[2], borderRadius: t.radii.md },
                isToday && { backgroundColor: onDark ? t.colors.pineRaised : t.colors.greenSoft },
              ]}>
              <View style={styles.weekFace}>
                {w.mood ? (
                  <MoodFace mood={w.mood} size={WEEK_FACE} featureScale={1} />
                ) : (
                  <View style={[styles.dot, { backgroundColor: t.colors[muted] }]} />
                )}
              </View>
              <Text variant={isToday ? 'labelStrong' : 'caption'} color={isToday ? strong : muted} numberOfLines={1}>
                {weekdayShort[dateOf(w.day).getDay()].slice(0, narrow ? 1 : 3)}
              </Text>
            </View>
          );
        })}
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

type DetailStat = { label: string; icon: FlowIconName; value: string };

/** Energy, sleep and workload as short label/value pairs for the summary panel. */
export function detailStats(c: CheckIn): DetailStat[] {
  const d = c.detail;
  if (!d) return [];
  const all: (Omit<DetailStat, 'value'> & { value?: string })[] = [
    { label: 'Energy', icon: 'bolt', value: energyOptions.find((o) => o.value === d.energy)?.label },
    { label: 'Sleep', icon: 'moon', value: sleepOptions.find((o) => o.value === d.sleep)?.label },
    { label: 'Workload', icon: 'briefcase', value: workloadOptions.find((o) => o.value === d.workload)?.label },
  ];
  return all.filter((x): x is DetailStat => !!x.value);
}

/**
 * Today's check-in once saved:
 * - header: a large mood face, "Feeling great" and the time, with a quiet
 *   "Change" pill on the right;
 * - detail: one raised panel with an icon, value and label for each answer;
 *   the whole panel opens the detail screen. Before detail, one "Add detail".
 * Spacing: 16 between blocks, 12 inside the panel.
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
  // When three columns and "Change" beside the title don't fit, stack the
  // detail as rows and put "Change" under the time.
  const narrow = useTight();
  // 360 to 379 (many Android phones): slightly smaller, so both lines still fit beside "Change".
  const snug = useWindowDimensions().width < 380;
  const change = (
    <Button
      variant={onDark ? 'outlineOnDark' : 'neutral'}
      label="Change"
      accessibilityLabel={`Change today's mood. Now ${moodById[checkIn.mood].label}`}
      onPress={onChange}
      fullWidth={false}
      style={[
        { paddingHorizontal: t.spacing[snug ? 3 : 4] },
        narrow ? { marginTop: t.spacing[2] } : styles.middle,
      ]}
    />
  );
  return (
    <View style={{ gap: t.spacing[4] }}>
      <View style={[styles.row, narrow && styles.top, { gap: t.spacing[snug ? 2 : 3] }]}>
        {/* Pull in the space MoodFace keeps for its ring, so the disc lines up with the panel below. */}
        <View style={{ marginLeft: -t.spacing[1] }}>
          <MoodFace mood={checkIn.mood} size={snug ? 48 : 56} featureScale={0.9} />
        </View>
        <View style={[styles.flex, { gap: t.spacing[0.5] }]}>
          <Text variant={snug ? 'title3' : 'title2'} color={strong} accessibilityRole="header" accessibilityLiveRegion="polite">
            {feeling[checkIn.mood]}
          </Text>
          <Text variant="caption" color={muted}>
            {/* Short so it stays on one line beside "Change"; the time never breaks. */}
            {`Today, ${formatTime(checkIn.updatedAt).replace(' ', '\u00a0')}`}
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
              backgroundColor: onDark ? t.colors.pineRaised : t.colors.surfaceSunken,
              borderRadius: t.radii.md,
              paddingVertical: t.spacing[3],
              paddingLeft: t.spacing[4],
              paddingRight: t.spacing[2],
              gap: t.spacing[2],
            },
          ]}>
          <View style={[styles.flex, narrow ? { gap: t.spacing[2] } : [styles.row, { gap: t.spacing[2] }]]}>
            {stats.map((s) => {
              const icon = <FlowIcon name={s.icon} color={onDark ? t.colors.mint : t.colors.green700} size={20} />;
              const label = (
                <Text variant="caption" color={muted} numberOfLines={1} style={narrow && styles.flex}>
                  {s.label}
                </Text>
              );
              const value = (
                <Text variant="labelStrong" color={strong} numberOfLines={1}>
                  {s.value}
                </Text>
              );
              return narrow ? (
                <View key={s.label} style={[styles.row, { gap: t.spacing[2] }]}>
                  {icon}
                  {label}
                  {value}
                </View>
              ) : (
                <View key={s.label} style={styles.flex}>
                  <View style={{ marginBottom: t.spacing[1], marginLeft: -t.spacing[0.5] }}>{icon}</View>
                  {value}
                  {label}
                </View>
              );
            })}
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
      <Text variant="title2" style={styles.prompt}>
        {prompt}
      </Text>
      <View style={[styles.row, styles.wrap, { gap: t.spacing[3] }]}>
        <Button label="Write about it" onPress={onWrite} fullWidth={false} />
        <Text variant="caption" color="inkMuted">
          Private to you
        </Text>
      </View>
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
  wrap: { flexWrap: 'wrap' },
  // Long prompts stay easy to read on wide cards.
  prompt: { maxWidth: 560 },
  middle: { alignSelf: 'center' },
  shrink: { flexShrink: 1 },
  top: { alignItems: 'flex-start' },
  week: { flexDirection: 'row' },
  weekDay: { alignItems: 'center', flex: 1 },
  // MoodFace reserves 4 around the face for its selected ring.
  weekFace: { height: WEEK_FACE + 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  disc: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
