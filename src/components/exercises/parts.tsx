import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Button, Card, IconButton, Text, Touchable } from '@/components/ui';
import { exerciseMinutes } from '@/features/exercises/engine';
import type { Exercise } from '@/features/exercises/types';
import { useTheme } from '@/theme';

import { ExerciseIcon, type ExerciseIconName } from './ExerciseIcon';

/** Figma: Exercises library / Exercise card (348:884 and siblings). The whole card starts the exercise. */
export function ExerciseCard({ exercise, onPress }: { exercise: Exercise; onPress: () => void }) {
  const t = useTheme();
  const minutes = exerciseMinutes(exercise);
  return (
    <Card onPress={onPress} accessibilityLabel={`${exercise.title}. ${exercise.summary}. ${minutes} minutes`}>
      <View style={[styles.cardRow, { gap: t.spacing[3] }]}>
        <View style={[styles.disc, { backgroundColor: t.colors.greenSoft }]}>
          <ExerciseIcon name={exercise.icon} color={t.colors.green700} size={22} />
        </View>
        <View style={styles.flex}>
          <Text variant="labelStrong">{exercise.title}</Text>
          <Text variant="caption" color="inkMuted">
            {exercise.summary}
          </Text>
        </View>
        <Text variant="caption" color="inkMuted">{`${minutes} min`}</Text>
      </View>
    </Card>
  );
}

/** Close on the left, centred title, an optional action on the right (Get help, Info). */
export function PlayerHeader({
  title,
  onClose,
  right,
  dark,
}: {
  title: string;
  onClose: () => void;
  right?: ReactNode;
  dark?: boolean;
}) {
  const t = useTheme();
  const ink = dark ? t.colors.onPrimary : t.colors.ink;
  return (
    <View style={[styles.header, { gap: t.spacing[2] }]}>
      <IconButton
        icon={<ExerciseIcon name="close" color={ink} size={20} />}
        accessibilityLabel="Close exercise"
        onPress={onClose}
        onDark={dark}
      />
      <Text variant="labelStrong" accessibilityRole="header" numberOfLines={2} style={[styles.headerTitle, { color: ink }]}>
        {title}
      </Text>
      <View style={styles.headerSide}>{right}</View>
    </View>
  );
}

export type RoundButtonTone = 'primary' | 'soft' | 'outline' | 'mint' | 'darkSoft';

/** Round player control: play/pause (large), restart, end, prev/next, -15s/+15s. */
export function RoundButton({
  icon,
  label,
  onPress,
  tone = 'outline',
  size = 56,
  text,
  disabled,
}: {
  icon?: ExerciseIconName;
  label: string;
  onPress: () => void;
  tone?: RoundButtonTone;
  size?: number;
  /** Text instead of an icon ("-15s"). */
  text?: string;
  disabled?: boolean;
}) {
  const t = useTheme();
  const c = t.colors;
  const bg = { primary: c.green700, soft: c.greenSoft, outline: c.surface, mint: c.mint, darkSoft: c.pine800 }[tone];
  const fg = { primary: c.onPrimary, soft: c.green700, outline: c.ink, mint: c.pine, darkSoft: c.onPrimary }[tone];
  const dark = tone === 'mint' || tone === 'darkSoft';
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      onDark={dark}
      radius={size / 2}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: disabled ? (dark ? c.pine800 : c.disabledBg) : bg,
        borderWidth: tone === 'outline' ? t.sizes.hairline : 0,
        borderColor: c.border,
      }}>
      {text ? (
        <Text variant="labelStrong" style={{ color: disabled ? (dark ? c.onDarkMuted : c.inkMuted) : fg }}>
          {text}
        </Text>
      ) : (
        icon && <ExerciseIcon name={icon} color={disabled ? (dark ? c.onDarkMuted : c.inkMuted) : fg} size={Math.round(size * 0.4)} />
      )}
    </Touchable>
  );
}

/** Row of bars: grounding steps, breathing rounds. Spoken as "Step 2 of 5". */
export function SegmentBar({ count, done, label, dark }: { count: number; done: number; label: string; dark?: boolean }) {
  const t = useTheme();
  const on = dark ? t.colors.mint : t.colors.green700;
  const off = dark ? t.colors.pine800 : t.colors.border;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: count, now: done }}
      style={[styles.segments, { gap: t.spacing[1] }]}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.segment, { backgroundColor: i < done ? on : off }]} />
      ))}
    </View>
  );
}

/** Countdown ring (Figma Muscle relaxation, 348:1153). */
export function ProgressRing({ size, progress, children }: { size: number; progress: number; children?: ReactNode }) {
  const t = useTheme();
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill} aria-hidden>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.colors.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t.colors.green700}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - Math.max(0, Math.min(1, progress)))}
          strokeLinecap="butt"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

/**
 * "End this session?" (exited early). Shown over the player, which pauses
 * underneath. Stopping is always fine; the copy never guilts.
 */
export function EndSessionDialog({
  minutesDone,
  onKeepGoing,
  onEnd,
}: {
  minutesDone: string;
  onKeepGoing: () => void;
  onEnd: () => void;
}) {
  const t = useTheme();
  return (
    <View style={[StyleSheet.absoluteFill, styles.scrim, { backgroundColor: t.colors.scrim, padding: t.spacing[5] }]}>
      <View
        accessibilityViewIsModal
        aria-modal
        role="dialog"
        aria-label="End this session?"
        style={[styles.dialog, { backgroundColor: t.colors.surface, borderRadius: t.radii.xl, padding: t.spacing[6], gap: t.spacing[3] }]}>
        <Text variant="title2" accessibilityRole="header">
          End this session?
        </Text>
        <Text color="inkMuted">{`You've done ${minutesDone}. Stopping early is fine, and it still counts.`}</Text>
        <View style={{ gap: t.spacing[2], marginTop: t.spacing[2] }}>
          <Button label="Keep going" onPress={onKeepGoing} />
          <Button variant="secondary" label="End session" onPress={onEnd} />
        </View>
      </View>
    </View>
  );
}

/** Spoken and shown when the player is paused. */
export function PausedNote({ dark }: { dark?: boolean }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      aria-live="polite"
      style={[
        styles.paused,
        { backgroundColor: dark ? t.colors.pine800 : t.colors.greenSoft, borderRadius: t.radii.full, paddingHorizontal: t.spacing[4] },
      ]}>
      <ExerciseIcon name="pause" color={dark ? t.colors.mint : t.colors.green700} size={16} />
      <Text variant="labelStrong" style={{ color: dark ? t.colors.mint : t.colors.green700 }}>
        Paused
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  disc: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  headerTitle: { flex: 1, textAlign: 'center' },
  headerSide: { minWidth: 48, alignItems: 'flex-end' },
  segments: { flexDirection: 'row' },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  scrim: { alignItems: 'center', justifyContent: 'center' },
  dialog: { width: '100%', maxWidth: 420 },
  paused: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32, alignSelf: 'center' },
});
