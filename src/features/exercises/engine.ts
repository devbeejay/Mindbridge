import type { Exercise, ExercisePhase, ExerciseStep } from './types';

/**
 * The timeline engine behind the one generic player. It turns an exercise into
 * a flat list of segments and moves through them. Pure functions only, so it
 * is easy to test and the screens stay thin.
 */

export type Segment = {
  /** Position in exercise.steps. */
  stepIndex: number;
  /** 0-based round (breathing repeats its steps). */
  round: number;
  /** Phase within the step, when the step has phases. */
  phaseIndex: number;
  phase?: ExercisePhase;
  step: ExerciseStep;
  /** null = waits for the person to press Next (prompt steps). */
  durationMs: number | null;
};

export function buildTimeline(exercise: Exercise): Segment[] {
  const rounds = Math.max(1, exercise.rounds ?? 1);
  const out: Segment[] = [];
  for (let round = 0; round < rounds; round += 1) {
    exercise.steps.forEach((step, stepIndex) => {
      if (step.phases?.length) {
        step.phases.forEach((phase, phaseIndex) =>
          out.push({ stepIndex, round, phaseIndex, phase, step, durationMs: phase.seconds * 1000 }),
        );
      } else if (step.prompt || step.seconds == null) {
        out.push({ stepIndex, round, phaseIndex: 0, step, durationMs: null });
      } else {
        out.push({ stepIndex, round, phaseIndex: 0, step, durationMs: step.seconds * 1000 });
      }
    });
  }
  return out;
}

/** Total timed length in ms (prompt steps count as 0). */
export function timedLengthMs(timeline: Segment[]) {
  return timeline.reduce((sum, s) => sum + (s.durationMs ?? 0), 0);
}

/** Whole minutes shown in the library ("4 min"), never under 1. */
export function exerciseMinutes(exercise: Exercise) {
  if (exercise.estimatedMinutes) return exercise.estimatedMinutes;
  return Math.max(1, Math.round(timedLengthMs(buildTimeline(exercise)) / 60000));
}

export type RunStatus = 'ready' | 'running' | 'paused' | 'complete';

export type RunState = {
  status: RunStatus;
  /** Current segment. */
  index: number;
  /** Time spent in the current segment. */
  segmentMs: number;
};

export const initialRunState: RunState = { status: 'ready', index: 0, segmentMs: 0 };

/** Move time forward while running. Crosses as many segments as the time covers. */
export function tick(state: RunState, timeline: Segment[], dtMs: number): RunState {
  if (state.status !== 'running' || dtMs <= 0) return state;
  let { index, segmentMs } = state;
  segmentMs += dtMs;
  for (;;) {
    const seg = timeline[index];
    if (!seg) return { status: 'complete', index: timeline.length - 1, segmentMs: 0 };
    if (seg.durationMs == null) return { ...state, index, segmentMs };
    if (segmentMs < seg.durationMs) return { ...state, index, segmentMs };
    segmentMs -= seg.durationMs;
    index += 1;
    if (index >= timeline.length) return { status: 'complete', index: timeline.length - 1, segmentMs: 0 };
  }
}

/** Jump to the first segment of the next step (Next, Skip this step). Completes after the last step. */
export function nextStep(state: RunState, timeline: Segment[]): RunState {
  const cur = timeline[state.index];
  let i = state.index + 1;
  while (i < timeline.length && timeline[i].stepIndex === cur.stepIndex && timeline[i].round === cur.round) i += 1;
  if (i >= timeline.length) return { status: 'complete', index: timeline.length - 1, segmentMs: 0 };
  return { status: state.status === 'ready' ? 'running' : state.status, index: i, segmentMs: 0 };
}

/** Back to the start of this step, or to the previous step if already at its start. */
export function prevStep(state: RunState, timeline: Segment[]): RunState {
  const start = stepStart(timeline, state.index);
  const atStart = state.index === start && state.segmentMs < 1500;
  const target = atStart && start > 0 ? stepStart(timeline, start - 1) : start;
  return { ...state, status: state.status === 'complete' ? 'paused' : state.status, index: target, segmentMs: 0 };
}

function stepStart(timeline: Segment[], index: number) {
  const cur = timeline[index];
  let i = index;
  while (i > 0 && timeline[i - 1].stepIndex === cur.stepIndex && timeline[i - 1].round === cur.round) i -= 1;
  return i;
}

/** Elapsed timed ms from the start of the exercise to the current position. */
export function positionMs(state: RunState, timeline: Segment[]) {
  let ms = 0;
  for (let i = 0; i < state.index; i += 1) ms += timeline[i].durationMs ?? 0;
  return ms + Math.min(state.segmentMs, timeline[state.index]?.durationMs ?? 0);
}

/** Move to an absolute timed position (audio scrubbing, -15s / +15s). Clamped to the exercise. */
export function seekTo(state: RunState, timeline: Segment[], targetMs: number): RunState {
  const total = timedLengthMs(timeline);
  let left = Math.max(0, Math.min(targetMs, total - 1));
  for (let i = 0; i < timeline.length; i += 1) {
    const d = timeline[i].durationMs ?? 0;
    if (left < d) return { ...state, status: state.status === 'complete' ? 'paused' : state.status, index: i, segmentMs: left };
    left -= d;
  }
  return state;
}

/** Seconds left in the current segment, rounded up for the countdown ("3"). */
export function secondsLeft(state: RunState, timeline: Segment[]) {
  const d = timeline[state.index]?.durationMs;
  if (d == null) return null;
  return Math.max(0, Math.ceil((d - state.segmentMs) / 1000));
}

/** 0..1 through the current segment. */
export function segmentProgress(state: RunState, timeline: Segment[]) {
  const d = timeline[state.index]?.durationMs;
  if (!d) return 0;
  return Math.min(1, state.segmentMs / d);
}

/** "3:42" */
export function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "6 minutes", "1 minute", "under a minute" for spoken and written summaries. */
export function minutesPhrase(seconds: number) {
  const m = Math.round(seconds / 60);
  if (m < 1) return 'under a minute';
  return m === 1 ? '1 minute' : `${m} minutes`;
}
