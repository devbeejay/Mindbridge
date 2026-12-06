import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { Button, Card, Text, Touchable } from '@/components/ui';
import {
  dateOf,
  weekdayShort,
  WARM_UP_CHECKINS,
  type DayStatus,
} from '@/features/insights/compute';
import { useTheme } from '@/theme';

import { InsightsIcon } from './icons';

/* -------------------------------------------------------------------------- */
/* Day circle                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * A day on the streak strip or calendar: filled = checked in, dashed = missed,
 * ringed = today. `onDark` for the green streak card.
 */
export function DayCircle({
  status,
  size,
  label,
  onDark,
  check,
}: {
  status: DayStatus;
  size: number;
  label?: string;
  onDark?: boolean;
  /** Draw a tick instead of the label when done (streak card, first week). */
  check?: boolean;
}) {
  const t = useTheme();
  const c = t.colors;
  const done = status === 'done';
  const fill = done ? (onDark ? c.mint : c.green700) : 'transparent';
  const ink = done ? (onDark ? c.pine : c.onPrimary) : onDark ? c.onPrimary : status === 'none' || status === 'future' ? c.inkMuted : c.ink;
  const edge =
    status === 'missed' || (status === 'today' && !done)
      ? { borderWidth: t.sizes.strokeStrong, borderStyle: 'dashed' as const, borderColor: onDark ? c.onDarkMuted : c.borderStrong }
      : null;
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: fill },
        edge,
        status === 'today' && !onDark && done && { borderWidth: 3, borderColor: c.mint },
      ]}>
      {done && check ? (
        <InsightsIcon name="check" color={ink} size={Math.round(size * 0.45)} />
      ) : label ? (
        <Text variant={done ? 'labelStrong' : 'label'} style={{ color: ink }} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const statusWord: Record<DayStatus, string> = {
  done: 'checked in',
  missed: 'no check-in',
  today: 'today, not checked in yet',
  future: '',
  none: '',
};

export function dayA11y(day: string, status: DayStatus) {
  const d = dateOf(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return [d, statusWord[status]].filter(Boolean).join(', ');
}

/* -------------------------------------------------------------------------- */
/* Streak card (Figma 351:835, dark green)                                    */
/* -------------------------------------------------------------------------- */

export function StreakCard({
  streak,
  week,
  onPress,
}: {
  streak: number;
  week: { day: string; status: DayStatus }[];
  onPress: () => void;
}) {
  const t = useTheme();
  const title = streak > 0 ? `${streak}-day streak` : 'No streak right now';
  const sub = streak > 0 ? 'Missed a day? No penalty. Just check in again.' : 'A 90-second check-in today starts a new one.';
  const doneCount = week.filter((w) => w.status === 'done').length;
  // Three-letter days don't fit seven across under 360 wide at 16sp; use one letter there.
  const narrow = useWindowDimensions().width < 360;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub} Checked in on ${doneCount} of the last 7 days. See your streak`}
      onPress={onPress}
      onDark
      radius={t.radii.xl}
      style={[styles.streak, { borderRadius: t.radii.xl, backgroundColor: t.colors.green700, padding: t.spacing[4], gap: t.spacing[4] }]}>
      <View style={[styles.row, { gap: t.spacing[3] }]}>
        <View style={[styles.flameDisc, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
          <InsightsIcon name="flame" color={t.colors.mint} size={22} />
        </View>
        <View style={styles.flex}>
          <Text variant="title2" style={{ color: t.colors.onPrimary }}>
            {title}
          </Text>
          <Text variant="caption" style={{ color: t.colors.onDarkMuted }}>
            {sub}
          </Text>
        </View>
        <FlowIcon name="chevronRight" color={t.colors.onPrimary} />
      </View>
      <View style={styles.week}>
        {week.map((w) => (
          <View key={w.day} style={[styles.weekDay, { gap: t.spacing[1] }]}>
            <DayCircle status={w.status} size={32} onDark check />
            <Text variant="caption" style={{ color: t.colors.onPrimary }} numberOfLines={1}>
              {weekdayShort[dateOf(w.day).getDay()].slice(0, narrow ? 1 : 3)}
            </Text>
          </View>
        ))}
      </View>
    </Touchable>
  );
}

/* -------------------------------------------------------------------------- */
/* First week (Figma 375:1008)                                                */
/* -------------------------------------------------------------------------- */

export function WarmUpCard({ count }: { count: number }) {
  const t = useTheme();
  const done = Math.min(count, WARM_UP_CHECKINS);
  return (
    <Card gap={3}>
      <Text variant="title3" accessibilityRole="header">
        Your trend is warming up
      </Text>
      <Text color="inkMuted">{`${done} of ${WARM_UP_CHECKINS} check-ins done`}</Text>
      <View
        style={[styles.row, styles.wrap, { gap: t.spacing[2] }]}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Check-ins towards your first trend"
        accessibilityValue={{ min: 0, max: WARM_UP_CHECKINS, now: done }}>
        {Array.from({ length: WARM_UP_CHECKINS }, (_, i) => (
          <DayCircle key={i} status={i < done ? 'done' : 'missed'} size={32} check />
        ))}
      </View>
      <View
        style={[
          styles.placeholder,
          { borderColor: t.colors.borderStrong, backgroundColor: t.colors.surfaceSunken, borderRadius: t.radii.md },
        ]}>
        <Text color="inkMuted" style={styles.center}>
          Your mood chart appears here
        </Text>
      </View>
      <Text color="inkMuted">Insights unlock after 7 check-ins, so they reflect real patterns and not one hard day.</Text>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Stats, pattern, lock                                                       */
/* -------------------------------------------------------------------------- */

export function StatTile({ value, label }: { value: number; label: string }) {
  const t = useTheme();
  return (
    <Card variant="sunken" padding={3} gap={1} style={styles.flex}>
      <View accessible accessibilityLabel={`${value} ${label.toLowerCase()}`}>
        <Text variant="title1" style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
        <Text variant="caption" color="inkMuted" style={{ marginTop: t.spacing[0.5] }}>
          {label}
        </Text>
      </View>
    </Card>
  );
}

/** Soft green note with sparkles (Figma's pattern card at the foot of Insights). */
export function PatternNote({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View style={[styles.row, styles.pattern, { backgroundColor: t.colors.greenSoft, gap: t.spacing[3], padding: t.spacing[4], borderRadius: t.radii.lg }, t.mode === 'highContrast' && { borderWidth: 1, borderColor: t.colors.border }]}>
      <View style={[styles.sparkDisc, { backgroundColor: t.colors.surface }]}>
        <InsightsIcon name="sparkles" color={t.colors.green700} />
      </View>
      <Text variant="label" style={styles.flex}>
        {children}
      </Text>
    </View>
  );
}

/**
 * 30 and 90-day trends on the free plan (PRD v1.2 freemium tier). The button
 * only shows once the upgrade screen is wired in (Flow 7).
 */
export function LockedTrend({ range, onUpgrade }: { range: number; onUpgrade: (() => void) | null }) {
  const t = useTheme();
  return (
    <Card gap={3}>
      <View style={[styles.row, { gap: t.spacing[3] }]}>
        <View style={[styles.sparkDisc, { backgroundColor: t.colors.greenSoft }]}>
          <FlowIcon name="lock" color={t.colors.green700} />
        </View>
        <Text variant="title3" accessibilityRole="header" style={styles.flex}>
          {`${range}-day trends are part of MindBridge+`}
        </Text>
      </View>
      <Text color="inkMuted">
        {`See how your mood moves over ${range} days, compared with the ${range} days before. Your 7-day trend, check-ins, journal and crisis support stay free.`}
      </Text>
      {onUpgrade ? (
        <Button label="See MindBridge+" onPress={onUpgrade} />
      ) : (
        <Text variant="label" color="inkMuted">
          MindBridge+ is coming soon.
        </Text>
      )}
    </Card>
  );
}

/** Grey chart-shaped blocks while Insights reads the device. */
export function InsightsSkeleton() {
  const t = useTheme();
  const bar = (w: `${number}%`, h = 14) => <View style={{ width: w, height: h, borderRadius: 7, backgroundColor: t.colors.border }} />;
  return (
    <>
      <Card gap={3}>
        {bar('40%')}
        {bar('30%', 24)}
        {bar('100%', 120)}
      </Card>
      <View style={[styles.row, { gap: t.spacing[3] }]}>
        {[0, 1, 2].map((i) => (
          <Card key={i} variant="sunken" gap={2} style={styles.flex}>
            {bar('40%', 24)}
            {bar('80%')}
          </Card>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  streak: {},
  flameDisc: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sparkDisc: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', flex: 1, minWidth: 0 },
  placeholder: { height: 140, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 16 },
  pattern: {},
});
