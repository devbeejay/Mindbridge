import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  buildTimeline,
  initialRunState,
  nextStep,
  positionMs,
  prevStep,
  seekTo,
  tick,
  timedLengthMs,
  type RunState,
  type Segment,
} from './engine';
import type { Exercise } from './types';

const TICK_MS = 200;

export type ExerciseRunner = {
  timeline: Segment[];
  state: RunState;
  segment: Segment;
  /** Timed ms from the start (for scrubbers). */
  position: number;
  total: number;
  /** Wall-clock seconds spent with the player running (pauses not counted). */
  activeSeconds: () => number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seekBy: (deltaMs: number) => void;
  restart: () => void;
};

/**
 * Runs any exercise on a timer. Mount it with a key per exercise so a new
 * exercise starts from a fresh state. Pauses itself when the app goes to the
 * background, so a phone call or lock never runs a session on without you.
 * `onSegmentChange` fires on every new phase or step (haptic cue).
 */
export function useExerciseRunner(exercise: Exercise, onSegmentChange?: (s: Segment) => void): ExerciseRunner {
  const timeline = useMemo(() => buildTimeline(exercise), [exercise]);
  const total = useMemo(() => timedLengthMs(timeline), [timeline]);
  const [state, setState] = useState<RunState>(initialRunState);
  const last = useRef<number | null>(null);
  const active = useRef(0);
  const cb = useRef(onSegmentChange);
  useEffect(() => {
    cb.current = onSegmentChange;
  });

  const running = state.status === 'running';
  useEffect(() => {
    if (!running) {
      last.current = null;
      return;
    }
    last.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = now - (last.current ?? now);
      last.current = now;
      active.current += dt;
      setState((s) => tick(s, timeline, dt));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running, timeline]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active') setState((s) => (s.status === 'running' ? { ...s, status: 'paused' } : s));
    });
    return () => sub.remove();
  }, []);

  const index = state.index;
  useEffect(() => {
    if (state.status === 'running' || state.status === 'ready') cb.current?.(timeline[index]);
    // Only on a segment change, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, timeline]);

  const set = useCallback((f: (s: RunState) => RunState) => setState(f), []);
  return {
    timeline,
    state,
    segment: timeline[Math.min(state.index, timeline.length - 1)],
    position: positionMs(state, timeline),
    total,
    activeSeconds: () => Math.round(active.current / 1000),
    start: () => set((s) => ({ ...s, status: 'running' })),
    pause: () => set((s) => (s.status === 'running' ? { ...s, status: 'paused' } : s)),
    resume: () => set((s) => (s.status === 'paused' || s.status === 'ready' ? { ...s, status: 'running' } : s)),
    toggle: () => set((s) => (s.status === 'running' ? { ...s, status: 'paused' } : s.status === 'complete' ? s : { ...s, status: 'running' })),
    next: () => set((s) => nextStep(s, timeline)),
    prev: () => set((s) => prevStep(s, timeline)),
    seekBy: (delta) => set((s) => seekTo(s, timeline, positionMs(s, timeline) + delta)),
    restart: () => {
      active.current = 0;
      set(() => ({ ...initialRunState, status: 'running' }));
    },
  };
}
