import type { Energy, MoodId, Sleep, Topic, Workload } from '@/services/checkins';
import { colors } from '@/theme';

export type MoodOption = { id: MoodId; label: string; color: string };

/** Left to right as in Figma (Home · one-tap check-in, 375:869). */
export const moods: MoodOption[] = [
  { id: 'great', label: 'Great', color: colors.moodGreat },
  { id: 'good', label: 'Good', color: colors.moodGood },
  { id: 'okay', label: 'Okay', color: colors.moodOkay },
  { id: 'low', label: 'Low', color: colors.moodLow },
  { id: 'rough', label: 'Rough', color: colors.moodRough },
];

export const moodById = Object.fromEntries(moods.map((m) => [m.id, m])) as Record<MoodId, MoodOption>;

/** Rough goes to the gentle follow-up (Check-in 3) instead of the usual Saved screen. */
export const isRoughMood = (mood: MoodId) => mood === 'rough';

export const energyOptions: { value: Energy; label: string; tag: string }[] = [
  { value: 'low', label: 'Low', tag: 'Low energy' },
  { value: 'medium', label: 'Medium', tag: 'Medium energy' },
  { value: 'high', label: 'High', tag: 'High energy' },
];

export const sleepOptions: { value: Sleep; label: string; tag: string }[] = [
  { value: 'under5', label: '<5h', tag: 'Under 5h sleep' },
  { value: '5to6', label: '5-6h', tag: '5-6h sleep' },
  { value: '7to8', label: '7-8h', tag: '7-8h sleep' },
  { value: '9plus', label: '9h+', tag: '9h+ sleep' },
];

export const workloadOptions: { value: Workload; label: string; tag: string }[] = [
  { value: 'light', label: 'Light', tag: 'Light workload' },
  { value: 'okay', label: 'Okay', tag: 'Okay workload' },
  { value: 'heavy', label: 'Heavy', tag: 'Heavy workload' },
];

export const topicOptions: { value: Topic; label: string }[] = [
  { value: 'work', label: 'Work' },
  { value: 'sleep', label: 'Sleep' },
  { value: 'people', label: 'People' },
];

/** Check-ins needed before Insights can say anything (Check-in 4 copy). */
export const PATTERN_MIN_CHECKINS = 7;
