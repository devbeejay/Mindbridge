import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui';
import { shortDate, weekdayShort, dateOf, type TimelinePoint } from '@/features/insights/compute';
import { useTheme } from '@/theme';

const HEIGHT = 120;
const PAD_Y = 10;
/** Room on the right for the end-point ring (Figma 351:835). */
const PAD_X = 8;

type Props = {
  points: TimelinePoint[];
  /** Spoken in place of the drawing (same facts as the chart). */
  description: string;
};

/**
 * Mood line for 7, 30 or 90 days (Figma: "Mood, last 30 days" card).
 * Score 1 (Rough) at the bottom to 5 (Great) at the top. Days without a
 * check-in are skipped rather than drawn as zero. The chart is one image for
 * screen readers, described by `description`.
 */
export function MoodChart({ points, description }: Props) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const plotW = Math.max(0, width - PAD_X * 2);
  const step = points.length > 1 ? plotW / (points.length - 1) : 0;
  const y = (score: number) => PAD_Y + ((5 - score) / 4) * (HEIGHT - PAD_Y * 2);

  const present = points
    .map((p, i) => (p.score == null ? null : { x: PAD_X + i * step, y: y(p.score) }))
    .filter((p): p is { x: number; y: number } => p != null);

  const line = present.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area =
    present.length > 1
      ? `${line} L${present[present.length - 1].x.toFixed(1)},${HEIGHT} L${present[0].x.toFixed(1)},${HEIGHT} Z`
      : '';
  const last = present[present.length - 1];
  const daily = points.length <= 7;

  // 7 days: every weekday. Longer ranges: four dates, as in Figma.
  const labels = daily
    ? points.map((p) => weekdayShort[dateOf(p.from).getDay()].slice(0, width > 0 && width < 300 ? 1 : 3))
    : [0, 1, 2, 3].map((k) => {
        const p = points[Math.round((k * (points.length - 1)) / 3)];
        return shortDate(k === 3 ? p.to : p.from);
      });

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={description} style={{ gap: t.spacing[2] }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {[1, 3, 5].map((s) => (
              <Line key={s} x1={0} x2={width} y1={y(s)} y2={y(s)} stroke={t.colors.border} strokeWidth={1} strokeDasharray="4 4" />
            ))}
            {!!area && <Path d={area} fill={t.colors.green100} opacity={0.6} />}
            {present.length > 1 && (
              <Path d={line} stroke={t.colors.green700} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            )}
            {daily && present.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={4} fill={t.colors.green700} />)}
            {last && <Circle cx={last.x} cy={last.y} r={6} fill={t.colors.surface} stroke={t.colors.green700} strokeWidth={2.5} />}
          </Svg>
        )}
      </View>
      <View style={styles.labels} importantForAccessibility="no-hide-descendants">
        {labels.map((l, i) => (
          <Text key={i} variant="caption" color="inkMuted" numberOfLines={1} style={daily ? styles.dailyLabel : undefined}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  dailyLabel: { flexShrink: 1 },
});
