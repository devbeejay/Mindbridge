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

const grounding = exerciseById['grounding-54321'];

/** The two short exercises on Today. */
export const suggestedMoments = [
  { id: exercise.id, title: exercise.title, detail: `${exerciseMinutes(exercise)} min`, art: 'breath' },
  { id: grounding.id, title: 'Grounding', detail: `${grounding.title}, ${exerciseMinutes(grounding)} min`, art: 'senses' },
] as const;
