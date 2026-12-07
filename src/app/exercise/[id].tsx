import { Redirect, useLocalSearchParams } from 'expo-router';

import { AudioPlayer, BreathPlayer, PromptPlayer, StepPlayer } from '@/components/exercises';
import { exerciseById } from '@/features/exercises/content';

/**
 * The one generic exercise player (PRD v1.2). The exercise's content decides
 * the layout; new exercises (including the 8 CBT ones) are content only.
 * Keyed by id so switching breathing pattern starts a fresh session.
 */
export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = id ? exerciseById[id] : undefined;
  if (!exercise) return <Redirect href="/breathe" />;
  switch (exercise.layout) {
    case 'breath':
      return <BreathPlayer key={exercise.id} exercise={exercise} />;
    case 'prompts':
      return <PromptPlayer key={exercise.id} exercise={exercise} />;
    case 'audio':
      return <AudioPlayer key={exercise.id} exercise={exercise} />;
    case 'steps':
      return <StepPlayer key={exercise.id} exercise={exercise} />;
  }
}
