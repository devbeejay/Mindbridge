import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { GetHelpButton, Text, Touchable } from '@/components/ui';
import { secondsLeft, segmentProgress } from '@/features/exercises/engine';
import type { Exercise } from '@/features/exercises/types';
import { useExercisePrefs, usePlayerSession } from '@/features/exercises/usePlayerSession';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/theme';

import { ExerciseIcon } from '../ExerciseIcon';
import { PausedNote, PlayerHeader, ProgressRing, RoundButton } from '../parts';

/**
 * Figma Flow 4: Muscle relaxation (PMR) (348:1134). A countdown ring for each
 * timed phase, Up next, and previous / play-pause / next. Any step-by-step
 * exercise with timed phases uses this layout.
 */
export function StepPlayer({ exercise }: { exercise: Exercise }) {
  const t = useTheme();
  const c = t.colors;
  const layout = useLayout();
  const [prefs] = useExercisePrefs();
  const { runner, requestClose, dialog } = usePlayerSession(exercise, { haptics: prefs.haptics });
  const { state, segment, timeline } = runner;
  const step = segment.step;
  const n = exercise.steps.length;
  const ready = state.status === 'ready';
  const running = state.status === 'running';
  const left = ready ? (segment.durationMs ?? 0) / 1000 : (secondsLeft(state, timeline) ?? 0);
  const next = exercise.steps[segment.stepIndex + 1];
  const ring = Math.min(220, layout.width - 2 * layout.margin - 64);
  const overline = `Step ${segment.stepIndex + 1} of ${n}${step.label ? ` · ${step.label}` : ''}`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.surface }]} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn grow style={{ gap: t.spacing[5], paddingBottom: t.spacing[4] }}>
          <PlayerHeader title={exercise.title} onClose={requestClose} right={<GetHelpButton />} />
          <Text variant="caption" weight="semiBold" style={[styles.center, { color: c.green700, letterSpacing: 0.4 }]}>
            {overline.toUpperCase()}
          </Text>

          <View style={styles.center2}>
            <ProgressRing size={ring} progress={ready ? 0 : segmentProgress(state, timeline)}>
              <View accessible accessibilityLiveRegion="polite" aria-live="polite" style={styles.ringText}>
                <Text variant="title3" style={{ color: c.green700 }}>
                  {ready ? 'Ready' : state.status === 'paused' ? 'Paused' : (segment.phase?.cue ?? '')}
                </Text>
                <Text variant="numeral" accessibilityLabel={`${left} seconds left`}>
                  {String(left)}
                </Text>
                <Text variant="caption" color="inkMuted">
                  seconds left
                </Text>
              </View>
            </ProgressRing>
          </View>

          <View style={{ gap: t.spacing[2] }}>
            <Text variant="title1" accessibilityRole="header" style={styles.center}>
              {step.title}
            </Text>
            {step.body && (
              <Text color="inkMuted" style={styles.center}>
                {step.body}
              </Text>
            )}
          </View>

          {state.status === 'paused' && <PausedNote />}

          {next && (
            <Touchable
              accessibilityRole="button"
              accessibilityLabel={`Up next: ${next.label ?? next.title}. Skip to it`}
              onPress={runner.next}
              radius={t.radii.lg}
              style={[styles.upNext, { backgroundColor: c.greenSoft, borderRadius: t.radii.lg, gap: t.spacing[3], paddingHorizontal: t.spacing[4] }]}>
              <Text variant="caption" weight="semiBold" style={{ color: c.green700 }}>
                Up next
              </Text>
              <Text variant="label" style={styles.flex}>
                {next.label ?? next.title}
              </Text>
              <ExerciseIcon name="chevronRight" color={c.green700} size={18} />
            </Touchable>
          )}

          <View style={[styles.controls, { gap: t.spacing[6] }]}>
            <RoundButton icon="chevronLeft" label="Previous step" onPress={runner.prev} disabled={ready} />
            <RoundButton
              tone="primary"
              size={72}
              icon={running ? 'pause' : 'play'}
              label={ready ? 'Start' : running ? 'Pause' : 'Resume'}
              onPress={runner.toggle}
            />
            <RoundButton icon="chevronRight" label="Next step" onPress={runner.next} />
          </View>
        </ContentColumn>
      </ScrollView>
      {dialog}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  center: { textAlign: 'center' },
  center2: { alignItems: 'center' },
  ringText: { alignItems: 'center' },
  upNext: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  flex: { flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 'auto' },
});
