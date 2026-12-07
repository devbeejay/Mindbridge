import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Vibration } from 'react-native';

import { EndSessionDialog } from '@/components/exercises/parts';
import { defaultExercisePrefs, exerciseSessionStore, type ExercisePrefs } from '@/services/exercises';

import { minutesPhrase, type Segment } from './engine';
import { finishSession, MIN_RECORDED_SECONDS } from './session';
import type { Exercise } from './types';
import { useExerciseRunner } from './useExerciseRunner';

export function leavePlayer() {
  if (router.canGoBack()) router.back();
  else router.replace('/breathe');
}

/** Player settings (haptics, voice), saved on the device. */
export function useExercisePrefs() {
  const [prefs, setPrefs] = useState<ExercisePrefs>(defaultExercisePrefs);
  useEffect(() => {
    exerciseSessionStore.getPrefs().then(setPrefs).catch(() => {});
  }, []);
  const update = (patch: Partial<ExercisePrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    exerciseSessionStore.setPrefs(next).catch(() => {});
  };
  return [prefs, update] as const;
}

/**
 * Everything the four player layouts share: the runner, saving the session
 * when it completes, a gentle haptic on each new phase, and "End this
 * session?" when someone closes part way (also on Android's back button).
 */
export function usePlayerSession(exercise: Exercise, opts: { autoStart?: boolean; haptics?: boolean } = {}) {
  const hapticsRef = useRef(opts.haptics);
  useEffect(() => {
    hapticsRef.current = opts.haptics;
  }, [opts.haptics]);
  const onSegment = (s: Segment) => {
    if (hapticsRef.current && s.phase && Platform.OS !== 'web') Vibration.vibrate(40);
  };
  const runner = useExerciseRunner(exercise, onSegment);
  const startedAt = useRef(new Date().toISOString());
  const [confirming, setConfirming] = useState(false);
  const resumeAfter = useRef(false);
  const finished = useRef(false);

  useEffect(() => {
    startedAt.current = new Date().toISOString();
    finished.current = false;
    if (opts.autoStart) runner.start();
    // Restart only when the exercise changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  const status = runner.state.status;
  useEffect(() => {
    if (status !== 'complete' || finished.current) return;
    finished.current = true;
    finishSession(exercise, startedAt.current, runner.activeSeconds(), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const requestClose = () => {
    if (runner.activeSeconds() < MIN_RECORDED_SECONDS) {
      leavePlayer();
      return;
    }
    resumeAfter.current = status === 'running';
    runner.pause();
    setConfirming(true);
  };
  const closeRef = useRef(requestClose);
  useEffect(() => {
    closeRef.current = requestClose;
  });

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeRef.current();
      return true;
    });
    return () => sub.remove();
  }, []);

  const dialog = confirming ? (
    <EndSessionDialog
      minutesDone={minutesPhrase(runner.activeSeconds())}
      onKeepGoing={() => {
        setConfirming(false);
        if (resumeAfter.current) runner.resume();
      }}
      onEnd={() => {
        setConfirming(false);
        finished.current = true;
        finishSession(exercise, startedAt.current, runner.activeSeconds(), false);
      }}
    />
  ) : null;

  return { runner, requestClose, dialog };
}
