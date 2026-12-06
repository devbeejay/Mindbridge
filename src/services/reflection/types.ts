import type { CheckIn } from '@/services/checkins';
import type { JournalEntry, JournalTag } from '@/services/journal';

export type ReflectionInput = {
  /** Entries written in the range. */
  entries: JournalEntry[];
  /** Mood check-ins in the range. */
  checkIns: CheckIn[];
  /** First and last day of the range, YYYY-MM-DD, local time. */
  from: string;
  to: string;
};

export type ReflectionSuggestion = { id: string; text: string };

export type WeeklyReflection = {
  from: string;
  to: string;
  /** One line for the card on the Journal list. */
  summary: string;
  /** Big line on the reflection screen. */
  headline: string;
  themes: string[];
  /** "What I noticed" paragraph. */
  noticed: string;
  /** "Try this week" items. */
  suggestions: ReflectionSuggestion[];
  /** Follow-up prompt for "Write about it". */
  promptId: string;
  /** How it was made. Lets the screen say the right thing about privacy. */
  source: 'template' | 'on-device-model' | 'cloud-model';
};

/**
 * Makes the weekly reflection. Whether the real one runs on the device or
 * through the Claude API is still open (PRD v1.2 section 10), so the app only
 * talks to this interface.
 */
export interface ReflectionGenerator {
  /** Null when there is too little to reflect on. */
  generate(input: ReflectionInput): Promise<WeeklyReflection | null>;
}

export type { JournalTag };
