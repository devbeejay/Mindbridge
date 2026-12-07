import { shownHelplines } from '@/config/helplines';
import type { SafetyPlanSectionId } from '@/services/crisis';

/*
 * DRAFT WORDING. A licensed clinical psychologist must review every string in
 * this file, on the crisis screens and in src/config/helplines.ts before
 * launch (PRD v1.2 §8). Sections follow the Stanley-Brown Safety Planning
 * Intervention. No Pidgin, Yoruba, Igbo or Hausa versions yet.
 */

export const DEFAULT_TRUSTED_MESSAGE =
  "Hi, it's me. I'm having a really hard time right now and I could use you. Can you call me or come and find me when you see this?";

export type SafetyPlanSection = {
  id: SafetyPlanSectionId;
  step: number;
  title: string;
  /** The question the step asks. */
  prompt: string;
  /** Field label for adding an item. */
  fieldLabel: string;
  /** Tap to add. Ideas only; the user's own words matter more. */
  ideas: string[];
};

export const SAFETY_PLAN_SECTIONS: SafetyPlanSection[] = [
  {
    id: 'warningSigns',
    step: 1,
    title: 'My warning signs',
    prompt: 'What thoughts, feelings or situations tell you a hard time might be starting?',
    fieldLabel: 'Add a warning sign',
    ideas: ["I stop replying to people", "I can't sleep", 'I feel like a burden', 'I stay in bed all day'],
  },
  {
    id: 'coping',
    step: 2,
    title: 'Things I can do on my own',
    prompt: 'What helps you feel even a little calmer, without needing anyone else?',
    fieldLabel: 'Add something that helps',
    ideas: ['Slow breathing for 1 minute', 'Take a cold shower', 'Go for a short walk', 'Listen to music I love', 'Pray or sit quietly'],
  },
  {
    id: 'peoplePlaces',
    step: 3,
    title: 'People and places that distract me',
    prompt: 'Who can you be around, or where can you go, to take your mind off things?',
    fieldLabel: 'Add a person or place',
    ideas: ['A friend I can call', 'My cousin', 'Church or mosque', 'A busy market or park'],
  },
  {
    id: 'professionals',
    step: 4,
    title: 'Professionals and helplines',
    prompt: 'Which doctor, counsellor or helpline can you contact? Add their number too.',
    fieldLabel: 'Add a name and number',
    ideas: [], // filled from the verified helpline list
  },
  {
    id: 'makingSafe',
    step: 5,
    title: 'Making my space safer',
    prompt: 'What can you do to keep yourself safe, like putting things you could use to hurt yourself out of reach?',
    fieldLabel: 'Add a step',
    ideas: ['Ask someone to keep my medicines', 'Put sharp things away', 'Stay where other people are'],
  },
];

export const sectionById = (id: string | undefined) => SAFETY_PLAN_SECTIONS.find((s) => s.id === id);

/** Professionals step suggests the verified helplines, number included. */
export const helplineIdeas = () => shownHelplines.map((h) => `${h.name}: ${h.display}`);
