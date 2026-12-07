import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { Button, Card, GetHelpButton, Text, useDelayedFlag } from '@/components/ui';
import { clock, exerciseMinutes } from '@/features/exercises/engine';
import type { Exercise } from '@/features/exercises/types';
import { usePlayerSession } from '@/features/exercises/usePlayerSession';
import { audioPackService, failNextAudioDownload, type AudioStatus } from '@/services/exercises';
import { isPreviewBuild } from '@/services/journal';
import { useTheme } from '@/theme';

import { ExerciseIcon } from '../ExerciseIcon';
import { PausedNote, PlayerHeader, RoundButton } from '../parts';

type Mode = 'audio' | 'text';
type AudioDemo = 'missing' | 'downloading' | 'failed' | 'checking';

/**
 * Figma Flow 4: Body scan (audio) (348:1071), plus the states Figma leaves
 * out: checking for the audio, audio not on the phone, downloading, and
 * download failed. The text guide always works offline, so nobody is blocked
 * on a download. There are no recordings yet: the timer drives the captions.
 */
export function AudioPlayer({ exercise }: { exercise: Exercise }) {
  const t = useTheme();
  const c = t.colors;
  const { demo } = useLocalSearchParams<{ demo?: AudioDemo }>();
  const [audio, setAudio] = useState<AudioStatus>({ state: 'checking' });
  // No recording for this exercise: go straight to the text guide.
  const [mode, setMode] = useState<Mode | null>(exercise.audio ? null : 'text');
  const cancel = useRef({ cancelled: false });
  const { runner, requestClose, dialog } = usePlayerSession(exercise);
  const { state, segment, position, total } = runner;
  const showSpinner = useDelayedFlag(audio.state === 'checking', t.motion.spinnerDelay);
  const pack = exercise.audio;

  const startDownload = async () => {
    if (!pack) return;
    cancel.current = { cancelled: false };
    setAudio({ state: 'downloading', progress: 0 });
    try {
      await audioPackService.download(pack.packId, (p) => setAudio({ state: 'downloading', progress: p }), cancel.current);
      setAudio({ state: 'ready' });
      setMode('audio');
    } catch {
      if (!cancel.current.cancelled) setAudio({ state: 'failed' });
    }
  };

  useEffect(() => {
    if (!pack) return;
    if (isPreviewBuild && demo) {
      if (demo === 'checking') return;
      if (demo === 'failed') {
        failNextAudioDownload();
        audioPackService.remove(pack.packId).then(startDownload);
        return;
      }
      audioPackService.remove(pack.packId).then(() => (demo === 'downloading' ? startDownload() : setAudio({ state: 'missing' })));
      return;
    }
    audioPackService
      .status(pack.packId)
      .then((s) => {
        setAudio({ state: s });
        if (s === 'ready') setMode('audio');
      })
      .catch(() => setAudio({ state: 'missing' }));
    return () => {
      cancel.current.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id, demo]);

  const meta = [`${exerciseMinutes(exercise)} min`, mode === 'text' ? 'Text guide' : 'Guided audio', 'Works offline'].join(' · ');
  const playing = state.status === 'running';
  const pct = total ? position / total : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.surfaceSunken }]} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn grow style={{ gap: t.spacing[4], paddingBottom: t.spacing[4] }}>
          <PlayerHeader title={exercise.title} onClose={requestClose} right={<GetHelpButton />} />
          <View style={{ gap: t.spacing[1] }}>
            <Text variant="title1" accessibilityRole="header">
              {exercise.heading ?? exercise.title}
            </Text>
            <Text color="inkMuted">{meta}</Text>
          </View>

          <Card padding={2} gap={1}>
            {exercise.steps.map((s, i) => {
              const now = mode != null && i === segment.stepIndex && state.status !== 'ready';
              const done = mode != null && (i < segment.stepIndex || state.status === 'complete');
              return (
                <View
                  key={s.id}
                  accessible
                  accessibilityLabel={`${s.title}${done ? ', done' : now ? ', now' : ''}`}
                  style={[styles.zone, { gap: t.spacing[3], borderRadius: t.radii.md, backgroundColor: now ? c.greenSoft : 'transparent' }]}>
                  {done ? (
                    <View style={[styles.status, { backgroundColor: c.green700 }]}>
                      <ExerciseIcon name="check" color={c.onPrimary} size={14} />
                    </View>
                  ) : now ? (
                    <View style={[styles.status, { backgroundColor: c.mint }]}>
                      <ExerciseIcon name={mode === 'audio' ? 'headphones' : 'book'} color={c.green700} size={14} />
                    </View>
                  ) : (
                    <View style={[styles.status, { borderWidth: 1, borderColor: c.borderStrong }]} />
                  )}
                  <Text variant={now ? 'labelStrong' : 'label'} color={done || now ? 'ink' : 'inkMuted'} style={styles.flex}>
                    {s.title}
                  </Text>
                  {now && (
                    <Text variant="caption" weight="semiBold" style={{ color: c.green700 }}>
                      Now
                    </Text>
                  )}
                </View>
              );
            })}
          </Card>

          {mode != null && state.status !== 'ready' && segment.step.body && (
            <View
              accessibilityLiveRegion="polite"
              aria-live="polite"
              style={[styles.caption, { backgroundColor: c.greenSoft, borderRadius: t.radii.lg, padding: t.spacing[4] }]}>
              <Text>{segment.step.body}</Text>
            </View>
          )}

          <View style={{ marginTop: 'auto', gap: t.spacing[3] }}>
            {mode == null ? (
              <AudioGate
                status={audio}
                showSpinner={showSpinner}
                sizeMb={pack?.sizeMb ?? 0}
                onDownload={startDownload}
                onCancel={() => {
                  cancel.current.cancelled = true;
                  setAudio({ state: 'missing' });
                }}
                onText={() => setMode('text')}
              />
            ) : (
              <>
                {state.status === 'paused' && <PausedNote />}
                <View
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityLabel="Time"
                  accessibilityValue={{ min: 0, max: Math.round(total / 1000), now: Math.round(position / 1000), text: `${clock(position)} of ${clock(total)}` }}>
                  <View style={[styles.track, { backgroundColor: c.border }]}>
                    <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: c.green700 }]} />
                  </View>
                  <View style={styles.times}>
                    <Text variant="caption" color="inkMuted">
                      {clock(position)}
                    </Text>
                    <Text variant="caption" color="inkMuted">
                      {clock(total)}
                    </Text>
                  </View>
                </View>
                <View style={[styles.controls, { gap: t.spacing[6] }]}>
                  <RoundButton tone="outline" text="-15s" label="Back 15 seconds" onPress={() => runner.seekBy(-15000)} disabled={state.status === 'ready'} />
                  <RoundButton
                    tone="primary"
                    size={72}
                    icon={playing ? 'pause' : 'play'}
                    label={state.status === 'ready' ? 'Start' : playing ? 'Pause' : 'Resume'}
                    onPress={runner.toggle}
                  />
                  <RoundButton tone="outline" text="+15s" label="Forward 15 seconds" onPress={() => runner.seekBy(15000)} disabled={state.status === 'ready'} />
                </View>
              </>
            )}
          </View>
        </ContentColumn>
      </ScrollView>
      {dialog}
    </SafeAreaView>
  );
}

/** Before playing: checking, not downloaded, downloading, failed. */
function AudioGate({
  status,
  showSpinner,
  sizeMb,
  onDownload,
  onCancel,
  onText,
}: {
  status: AudioStatus;
  showSpinner: boolean;
  sizeMb: number;
  onDownload: () => void;
  onCancel: () => void;
  onText: () => void;
}) {
  const t = useTheme();
  const c = t.colors;
  if (status.state === 'checking') {
    return (
      <View accessible accessibilityLabel="Getting the audio ready" aria-busy style={[styles.gateRow, { gap: t.spacing[3], minHeight: 120 }]}>
        {showSpinner && (
          <>
            <ActivityIndicator color={c.green700} />
            <Text color="inkMuted">Getting the audio ready…</Text>
          </>
        )}
      </View>
    );
  }
  if (status.state === 'downloading') {
    const pct = Math.round(status.progress * 100);
    return (
      <Card gap={3}>
        <Text variant="labelStrong" accessibilityLiveRegion="polite" aria-live="polite">{`Downloading audio… ${pct}%`}</Text>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Download"
          accessibilityValue={{ min: 0, max: 100, now: pct }}
          style={[styles.track, { backgroundColor: c.border }]}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: c.green700 }]} />
        </View>
        <Text variant="caption" color="inkMuted">
          After this it plays without internet.
        </Text>
        <View style={[styles.gateButtons, { gap: t.spacing[2] }]}>
          <Button variant="secondary" label="Cancel" onPress={onCancel} />
          <Button variant="text" label="Use the text guide" onPress={onText} />
        </View>
      </Card>
    );
  }
  const failed = status.state === 'failed';
  return (
    <Card variant={failed ? 'outlined' : 'outlined'} gap={3}>
      <View style={[styles.gateRow, { gap: t.spacing[3] }]}>
        <View style={[styles.gateIcon, { backgroundColor: failed ? c.helpBg : c.greenSoft }]}>
          <ExerciseIcon name={failed ? 'wifiOff' : 'download'} color={failed ? c.helpIcon : c.green700} size={22} />
        </View>
        <Text variant="labelStrong" accessibilityRole="header" style={styles.flex}>
          {failed ? "Couldn't download the audio" : "The audio isn't on this phone yet"}
        </Text>
      </View>
      <Text color="inkMuted">
        {failed
          ? 'Check your connection and try again. The text guide works offline now.'
          : `Download it once (${sizeMb} MB) and it plays offline. Or follow the text guide now.`}
      </Text>
      <Button label={failed ? 'Try again' : `Download audio (${sizeMb} MB)`} icon={failed ? undefined : <ExerciseIcon name="download" color={c.onPrimary} size={20} />} onPress={onDownload} />
      <Button variant="secondary" label="Use the text guide" onPress={onText} />
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  flex: { flex: 1, minWidth: 0 },
  zone: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 12, paddingVertical: 8 },
  status: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  caption: {},
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  gateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  gateIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  gateButtons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
