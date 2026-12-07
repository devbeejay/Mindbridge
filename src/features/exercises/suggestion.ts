import { exerciseById } from './content';
import { exerciseMinutes } from './engine';

/**
 * The breathing exercise suggested on Today and after a check-in. The title is
 * built from the script so the minutes shown always match what plays.
 */
const exercise = exerciseById['box-breathing'];

export const suggestedBreathing = {
  id: exercise.id,
  title: `${exercise.title}, ${exerciseMinutes(exercise)} min`,
} as const;
