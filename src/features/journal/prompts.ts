import type { JournalTag } from '@/services/journal';

/**
 * CBT-style journal prompts (PRD v1.2: "structured prompts based on CBT
 * principles"). Draft wording: to be reviewed with the clinical reviewer
 * alongside the safety check-in.
 */
export type JournalPrompt = { id: string; text: string };

export const prompts: JournalPrompt[] = [
  { id: 'win', text: 'What is one small thing you did today that felt like a win?' },
  { id: 'thought-friend', text: 'What thought kept coming back today? What would you say to a friend who had it?' },
  { id: 'situation', text: 'What happened, how did you feel, and what did you do next?' },
  { id: 'control', text: 'What is worrying you right now? Which part of it can you control?' },
  { id: 'energy', text: 'What drained your energy today, and what gave some back?' },
  { id: 'grateful', text: 'What is one thing you are grateful for today, however small?' },
  { id: 'evidence', text: 'Think of a worry from today. What facts support it, and what facts don’t?' },
  { id: 'tomorrow', text: 'What would make tomorrow a little easier?' },
];

/** Follow-ups that are not in the daily rotation. */
const extra: JournalPrompt[] = [{ id: 'reflection-helped', text: 'What helped this week, even a little?' }];

export function promptById(id: string | undefined) {
  return [...prompts, ...extra].find((p) => p.id === id);
}

/** Today's prompt: the same all day, a different one tomorrow. */
export function promptForDay(date = new Date()) {
  const day = Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86_400_000);
  return prompts[((day % prompts.length) + prompts.length) % prompts.length];
}

export function nextPrompt(currentId: string | undefined) {
  const i = prompts.findIndex((p) => p.id === currentId);
  return prompts[(i + 1) % prompts.length];
}

export const tagOptions: { value: JournalTag; label: string }[] = [
  { value: 'work', label: 'Work' },
  { value: 'sleep', label: 'Sleep' },
  { value: 'family', label: 'Family' },
  { value: 'money', label: 'Money' },
];

export const tagLabel = Object.fromEntries(tagOptions.map((o) => [o.value, o.label])) as Record<JournalTag, string>;
