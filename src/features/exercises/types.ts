import type { ExerciseIconName } from '@/components/exercises/ExerciseIcon';

/**
 * Content model for every exercise in the app. One generic player reads it
 * (PRD v1.2: "delivered through one generic exercise player so new content
 * needs no new screens"), so a new breathing, grounding or CBT exercise is a
 * new entry in content.ts, not a new screen. See ./README.md.
 */

/** What the person does in a timed phase. Drives the breathing circle and haptic cue. */
export type PhaseKind = 'in' | 'hold' | 'out' | 'tense' | 'release' | 'rest';

export type ExercisePhase = {
  kind: PhaseKind;
  /** Shown big on screen and read out: "Breathe in", "Tense". */
  cue: string;
  seconds: number;
};

export type ExerciseStep = {
  id: string;
  /** Main line for the step: "Clench both fists", "Name 5 things you can see". */
  title: string;
  /** Short name for overlines and lists: "Hands", "See". */
  label?: string;
  /** Guidance under the title, or the caption shown while audio plays. */
  body?: string;
  /** Timed phases that run in order (breathing, tense and release). */
  phases?: ExercisePhase[];
  /** A plain timed step with no phases (a body scan zone). */
  seconds?: number;
  /**
   * Answer fields. A prompt step waits for the person to press Next instead of
   * running a timer. Answers stay on the screen and are never saved.
   */
  prompt?: { count: number; placeholder: string; fieldLabel: string };
  /** Label of the Next button on a prompt step: "Next sense: Feel". */
  nextLabel?: string;
};

/**
 * How the player lays the exercise out. The timeline engine is the same for
 * all of them; only the screen differs.
 * - breath: dark screen, growing circle, rounds (Figma Breathing player)
 * - steps: countdown ring with Up next, step by step (Figma Muscle relaxation)
 * - audio: audio-style guide with zones, scrubber and +/-15s (Figma Body scan)
 * - prompts: one question per step with answer fields (Figma Grounding)
 * CBT exercises (thought record, worry time) will mostly use prompts or steps.
 */
export type PlayerLayout = 'breath' | 'steps' | 'audio' | 'prompts';

export type ExerciseCategory = 'breathing' | 'grounding' | 'cbt';

export type Exercise = {
  id: string;
  title: string;
  /** One line under the title in the library. */
  summary: string;
  category: ExerciseCategory;
  icon: ExerciseIconName;
  layout: PlayerLayout;
  /** Short name for the pattern switcher on the breathing player: "Box 4-4-4-4". */
  shortTitle?: string;
  /** Heading on the player when it differs from the title ("Soften from head to toe"). */
  heading?: string;
  /** Times the whole list of steps repeats (breathing rounds). Default 1. */
  rounds?: number;
  steps: ExerciseStep[];
  /** Library length for exercises with untimed steps. Timed exercises work it out. */
  estimatedMinutes?: number;
  /** Optional recorded guide. Text captions always work without it. */
  audio?: { packId: string; sizeMb: number };
  /** What this exercise is good for (Info panel on the player). */
  about?: string;
  /**
   * Clinical review state. Every script is a DRAFT until the clinical advisor
   * signs it off (PRD v1.2 section 8). Preview builds say so on screen.
   */
  review: 'draft' | 'approved';
};
