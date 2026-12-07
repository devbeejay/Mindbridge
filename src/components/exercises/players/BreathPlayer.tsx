import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { SwitchIndicator, Text, Touchable } from '@/components/ui';
import { exercises } from '@/features/exercises/content';
import { secondsLeft } from '@/features/exercises/engine';
import type { Exercise } from '@/features/exercises/types';
import { useExercisePrefs, usePlayerSession } from '@/features/exercises/usePlayerSession';
import { useLayout } from '@/hooks/useLayout';
import { isPreviewBuild } from '@/services/journal';
import { useTheme } from '@/theme';

import { ExerciseIcon, type ExerciseIconName } from '../ExerciseIcon';
import { PlayerHeader, RoundButton, SegmentBar } from '../parts';

const SMALL = 0.8;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** Figma Flow 4: Breathing player (348:934). Dark screen, circle grows on in-breaths. */
export function BreathPlayer({ exercise }: { exercise: Exercise }) {
  const t = useTheme();
  const c = t.colors;
  const layout = useLayout();
  const [prefs, setPrefs] = useExercisePrefs();
  const [showInfo, setShowInfo] = useState(false);
  const { runner, requestClose, dialog } = usePlayerSession(exercise, { haptics: prefs.haptics });
  const { state, segment, timeline } = runner;
  const reduceMotion = useReduceMotion();

  const rounds = Math.max(1, exercise.rounds ?? 1);
  const running = state.status === 'running';
  const paused = state.status === 'paused';
  const ready = state.status === 'ready';
  const left = secondsLeft(state, timeline);

  // Circle: grows over an in-breath, shrinks over an out-breath, holds still on a hold.
  const [scale] = useState(() => new Animated.Value(SMALL));
  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    if (!running || !segment.phase) {
      scale.stopAnimation();
      return;
    }
    const kind = segment.phase.kind;
    if (kind !== 'in' && kind !== 'out') return;
    const remaining = (segment.durationMs ?? 0) - state.segmentMs;
    const anim = Animated.timing(scale, {
      toValue: kind === 'in' ? 1 : SMALL,
      duration: Math.max(0, remaining),
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: Platform.OS !== 'web',
    });
    anim.start();
    return () => anim.stop();
    // Re-plan only when the phase changes or play/pause flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.index, running, reduceMotion]);

  const size = Math.min(264, layout.width - 2 * layout.margin - 32);
  const cue = ready ? 'Ready?' : paused ? 'Paused' : (segment.phase?.cue ?? '');
  const pattern = exercises.filter((e) => e.layout === 'breath');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.pine }]} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn grow style={{ gap: t.spacing[5], paddingBottom: t.spacing[4] }}>
          <PlayerHeader
            dark
            title={exercise.title}
            onClose={requestClose}
            right={
              <Touchable
                accessibilityRole="button"
                accessibilityLabel={`About ${exercise.title}`}
                state={{ expanded: showInfo }}
                onPress={() => setShowInfo((v) => !v)}
                onDark
                radius={t.radii.full}
                style={styles.info}>
                <Text variant="label" style={{ color: c.mint }}>
                  Info
                </Text>
              </Touchable>
            }
          />

          <View role="radiogroup" aria-label="Breathing pattern" style={[styles.chips, { gap: t.spacing[2] }]}>
            {pattern.map((p) => {
              const selected = p.id === exercise.id;
              return (
                <Touchable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityLabel={p.title}
                  state={{ selected, checked: selected }}
                  onDark
                  radius={t.radii.full}
                  onPress={() => !selected && router.replace(`/exercise/${p.id}`)}
                  style={[styles.chip, { backgroundColor: selected ? c.mint : c.pine800, borderRadius: t.radii.full }]}>
                  <Text variant="label" style={{ color: selected ? c.pine : c.onPrimary }}>
                    {p.shortTitle ?? p.title}
                  </Text>
                </Touchable>
              );
            })}
          </View>

          {showInfo && (
            <View style={[styles.panel, { backgroundColor: c.pine800, borderRadius: t.radii.lg, padding: t.spacing[4], gap: t.spacing[2] }]}>
              <Text style={{ color: c.onPrimary }}>{exercise.about}</Text>
              <Text variant="caption" style={{ color: c.onDarkMuted }}>
                {isPreviewBuild && exercise.review === 'draft'
                  ? 'Stop if you feel dizzy and breathe normally. Preview: this script is a draft awaiting clinical review.'
                  : 'Stop if you feel dizzy and breathe normally.'}
              </Text>
            </View>
          )}

          {/* The circle. The cue is spoken politely as it changes. */}
          <View style={[styles.circleWrap, { height: size }]}>
            <View style={[styles.round, { width: size, height: size, backgroundColor: c.pine800 }]} />
            <View style={[styles.round, { width: size * 0.78, height: size * 0.78, backgroundColor: c.green700 }]} />
            <Animated.View
              style={[styles.round, { width: size * 0.6, height: size * 0.6, backgroundColor: c.mint, transform: [{ scale }] }]}
            />
            <View accessible accessibilityLiveRegion="polite" aria-live="polite" style={[styles.cue, { maxWidth: size * 0.6 * SMALL - 8 }]}>
              <Text variant="title3" style={[styles.center, { color: c.pine }]}>
                {cue}
              </Text>
              {!ready && left != null && (
                <Text variant="numeral" style={[styles.center, { color: c.pine }]} accessibilityLabel={`${left} seconds`}>
                  {String(left)}
                </Text>
              )}
            </View>
          </View>

          <View style={{ gap: t.spacing[3] }}>
            <Text variant="labelStrong" style={[styles.center, { color: c.mint }]}>
              {`Round ${Math.min(segment.round + 1, rounds)} of ${rounds}`}
            </Text>
            <SegmentBar dark count={rounds} done={ready ? 0 : segment.round + 1} label={`Round ${segment.round + 1} of ${rounds}`} />
          </View>

          <View style={[styles.panel, { backgroundColor: c.pine800, borderRadius: t.radii.lg }]}>
            <DarkSwitchRow
              icon="phone"
              title="Vibrate with each breath"
              description={Platform.OS === 'web' ? 'On your phone, follow along with your eyes closed' : 'Follow along with your eyes closed'}
              value={prefs.haptics}
              onChange={(v) => setPrefs({ haptics: v })}
            />
            <DarkSwitchRow
              icon="headphones"
              title="Guided voice"
              description="Coming when the recordings are ready"
              value={false}
              disabled
              onChange={() => {}}
            />
          </View>

          <View style={[styles.controls, { gap: t.spacing[6] }]}>
            <RoundButton tone="darkSoft" icon="restart" label="Start again" onPress={runner.restart} disabled={ready} />
            <RoundButton
              tone="mint"
              size={72}
              icon={running ? 'pause' : 'play'}
              label={ready ? 'Start' : running ? 'Pause' : 'Resume'}
              onPress={runner.toggle}
            />
            <RoundButton tone="darkSoft" icon="close" label="End session" onPress={requestClose} />
          </View>
        </ContentColumn>
      </ScrollView>
      {dialog}
    </SafeAreaView>
  );
}

function DarkSwitchRow({
  icon,
  title,
  description,
  value,
  onChange,
  disabled,
}: {
  icon: ExerciseIconName;
  title: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const t = useTheme();
  const c = t.colors;
  return (
    <Touchable
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={description}
      state={{ checked: value, disabled }}
      disabled={disabled}
      onDark
      onPress={() => onChange(!value)}
      style={[styles.switchRow, { padding: t.spacing[4], gap: t.spacing[3] }]}>
      <ExerciseIcon name={icon} color={c.onPrimary} size={20} />
      <View style={styles.flex}>
        <Text variant="labelStrong" style={{ color: c.onPrimary }}>
          {title}
        </Text>
        <Text variant="caption" style={{ color: c.onDarkMuted }}>
          {description}
        </Text>
      </View>
      <SwitchIndicator value={value} disabled={disabled} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  info: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  chip: { minHeight: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  panel: { overflow: 'hidden' },
  circleWrap: { alignItems: 'center', justifyContent: 'center' },
  round: { position: 'absolute', borderRadius: 999 },
  cue: { position: 'absolute', alignItems: 'center' },
  center: { textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 'auto' },
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
