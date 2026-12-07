import { router } from 'expo-router';

import { dayKey, streakLength } from '@/features/checkin/dates';
import { exerciseSessionStore, type ExerciseSession } from '@/services/exercises';

import type { Exercise } from './types';

/** Runs shorter than this are not worth recording when someone backs out. */
export const MIN_RECORDED_SECONDS = 10;

/**
 * Save the run on the device and open Session complete. Ending early is
 * recorded too (completed: false), because a few minutes still count.
 */
export async function finishSession(exercise: Exercise, startedAt: string, seconds: number, completed: boolean) {
  const id = `ex_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const session: ExerciseSession = {
    id,
    exerciseId: exercise.id,
    startedAt,
    endedAt: new Date().toISOString(),
    seconds,
    completed,
    sync: 'pending',
  };
  try {
    await exerciseSessionStore.add(session);
  } catch {
    // Storage failing must not trap someone in the player; the summary still shows.
  }
  router.replace({
    pathname: '/exercise/complete',
    params: { id: exercise.id, session: id, seconds: String(seconds), ...(completed ? {} : { early: '1' }) },
  });
}

/** Days in a row with at least one finished exercise. */
export function practiceStreak(sessions: ExerciseSession[], today = dayKey()) {
  return streakLength(
    sessions.filter((s) => s.completed).map((s) => dayKey(new Date(s.endedAt))),
    today,
  );
}
