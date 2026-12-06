import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, IconButton, Text } from '@/components/ui';
import { dayStatus, monthGrid, monthLabel } from '@/features/insights/compute';
import { useTheme } from '@/theme';

import { dayA11y, DayCircle } from './parts';

const WEEKDAYS = [
  ['M', 'Monday'],
  ['T', 'Tuesday'],
  ['W', 'Wednesday'],
  ['T', 'Thursday'],
  ['F', 'Friday'],
  ['S', 'Saturday'],
  ['S', 'Sunday'],
] as const;

type Props = {
  done: Set<string>;
  /** First day with a check-in; missed circles start after it. */
  firstDay: string | null;
  today: string;
};

/**
 * Month calendar on Streak detail (Figma 351:963). Back to the month of the
 * first check-in, forward to this month. Each day is read out with its status.
 */
export function StreakCalendar({ done, firstDay, today }: Props) {
  const t = useTheme();
  const [ty, tm] = today.split('-').map(Number);
  const [month, setMonth] = useState({ y: ty, m: tm - 1 });
  const [width, setWidth] = useState(0);

  const first = firstDay ?? today;
  const [fy, fm] = first.split('-').map(Number);
  const index = (y: number, m: number) => y * 12 + m;
  const canBack = index(month.y, month.m) > index(fy, fm - 1);
  const canForward = index(month.y, month.m) < index(ty, tm - 1);
  const move = (delta: number) => {
    const d = new Date(month.y, month.m + delta, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
  };

  const weeks = monthGrid(month.y, month.m);
  const cell = width ? width / 7 : 0;
  const circle = Math.max(28, Math.min(40, Math.floor(cell) - 4));
  const label = monthLabel(month.y, month.m);
  const count = weeks.flat().filter((d) => d && done.has(d)).length;

  return (
    <Card gap={3}>
      <View style={styles.header}>
        <IconButton
          icon="chevronLeft"
          variant="ghost"
          accessibilityLabel="Previous month"
          disabled={!canBack}
          onPress={() => move(-1)}
        />
        <Text variant="labelStrong" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>
          {label}
        </Text>
        <IconButton
          icon="chevronRight"
          variant="ghost"
          accessibilityLabel="Next month"
          disabled={!canForward}
          onPress={() => move(1)}
        />
      </View>
      <Text variant="caption" color="inkMuted" style={styles.center}>
        {`${count} check-in${count === 1 ? '' : 's'} this month`}
      </Text>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: t.spacing[2] }}>
        <View style={styles.week} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {WEEKDAYS.map(([s, long]) => (
            <View key={long} style={styles.cell}>
              <Text variant="label" color="inkMuted">
                {s}
              </Text>
            </View>
          ))}
        </View>
        {cell > 0 &&
          weeks.map((week, i) => (
            <View key={i} style={styles.week}>
              {week.map((day, j) => {
                if (!day) return <View key={j} style={styles.cell} />;
                const status = dayStatus(day, done, firstDay, today);
                const isToday = day === today;
                return (
                  <View key={day} style={styles.cell} accessible accessibilityLabel={dayA11y(day, status) + (isToday && status === 'done' ? ', today' : '')}>
                    <DayCircle status={status} size={circle} label={String(Number(day.slice(8)))} />
                  </View>
                );
              })}
            </View>
          ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, textAlign: 'center' },
  center: { textAlign: 'center' },
  week: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', minWidth: 0 },
});
