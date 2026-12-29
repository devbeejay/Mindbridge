import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text, Touchable } from '@/components/ui';
import { useTheme } from '@/theme';

import { useTight } from './useTight';

export type Moment = {
  id: string;
  title: string;
  /** "4 min", worked out from the exercise script. */
  detail: string;
  art: 'breath' | 'senses';
};

const ART = 72;

/** Rings that widen like a slow breath. */
function BreathArt() {
  const c = useTheme().colors;
  return (
    <Svg width={ART} height={ART} viewBox="0 0 72 72">
      <Circle cx={36} cy={36} r={36} fill={c.surface} opacity={0.5} />
      <Circle cx={36} cy={36} r={26} fill={c.surface} opacity={0.75} />
      <Circle cx={36} cy={36} r={16} fill={c.surface} />
      <Circle cx={36} cy={36} r={7} fill={c.green700} />
    </Svg>
  );
}

/** 5-4-3-2-1: five dots, each one bigger as you settle. */
function SensesArt() {
  const c = useTheme().colors;
  const dots = [
    { x: 4, r: 3 },
    { x: 17, r: 5 },
    { x: 35, r: 7.5 },
    { x: 58, r: 10.5 },
    { x: 87, r: 13.5 },
  ];
  return (
    <Svg width={102} height={ART} viewBox="0 0 102 72">
      {dots.map((d, i) => (
        <Circle key={d.x} cx={d.x} cy={36} r={d.r} fill={i === dots.length - 1 ? c.green700 : c.surface} />
      ))}
    </Svg>
  );
}

/** Two short exercises side by side; stacked on small phones and with large text. */
export function Moments({ items, onOpen }: { items: Moment[]; onOpen: (id: string) => void }) {
  const t = useTheme();
  const tight = useTight();
  const highContrast = t.mode === 'highContrast';
  return (
    <View style={[!tight && styles.row, { gap: t.spacing[3] }]}>
      {items.map((m) => {
        const bg = m.art === 'breath' ? t.colors.calm : t.colors.cream;
        return (
          <Touchable
            key={m.id}
            accessibilityRole="button"
            accessibilityLabel={`${m.title}, ${m.detail}`}
            onPress={() => onOpen(m.id)}
            radius={t.radii.lg}
            style={[
              tight ? styles.stacked : styles.tile,
              {
                backgroundColor: bg,
                borderColor: highContrast ? t.colors.border : bg,
                borderWidth: t.sizes.hairline,
                borderRadius: t.radii.lg,
                padding: t.spacing[3],
                gap: t.spacing[3],
              },
            ]}>
            <View aria-hidden pointerEvents="none" style={tight && styles.artStacked}>
              {m.art === 'breath' ? <BreathArt /> : <SensesArt />}
            </View>
            <View style={tight && styles.flex}>
              <Text variant="labelStrong">{m.title}</Text>
              <Text variant="caption" color="inkMuted">
                {m.detail}
              </Text>
            </View>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  tile: { flex: 1, justifyContent: 'space-between' },
  stacked: { flexDirection: 'row', alignItems: 'center' },
  artStacked: { width: 102, alignItems: 'center' },
});
