import type { Exercise, ExercisePhase, ExerciseStep } from './types';

/**
 * Launch exercises for Figma Flow 4 (Breathing and grounding, F04/F05).
 *
 * DRAFT SCRIPTS: every title, cue and line below is placeholder wording
 * written from common practice. A licensed clinical psychologist must review
 * and approve the scripts, timings and cautions before launch (PRD v1.2
 * section 8). Set `review: 'approved'` only after that sign-off.
 *
 * The 8 CBT exercises from the PRD are added here later as more entries
 * (category 'cbt'), with no new screens. See ./README.md.
 */

const phase = (kind: ExercisePhase['kind'], cue: string, seconds: number): ExercisePhase => ({ kind, cue, seconds });

const breath = (phases: ExercisePhase[]): ExerciseStep[] => [{ id: 'breath', title: 'Breathe', phases }];

const tenseRelease = (id: string, label: string, title: string, body: string): ExerciseStep => ({
  id,
  label,
  title,
  body,
  phases: [phase('tense', 'Tense', 5), phase('release', 'Release', 20), phase('tense', 'Tense', 5), phase('release', 'Release', 20)],
});

const sense = (id: string, n: number, label: string, title: string, body: string, nextLabel: string, placeholder: string): ExerciseStep => ({
  id,
  label,
  title,
  body,
  nextLabel,
  prompt: { count: n, placeholder, fieldLabel: `Something you can ${label.toLowerCase()}` },
});

export const exercises: Exercise[] = [
  {
    id: 'box-breathing',
    title: 'Box breathing',
    shortTitle: 'Box 4-4-4-4',
    summary: 'Slows heart rate, eases tension',
    category: 'breathing',
    icon: 'wind',
    layout: 'breath',
    rounds: 15,
    steps: breath([
      phase('in', 'Breathe in', 4),
      phase('hold', 'Hold', 4),
      phase('out', 'Breathe out', 4),
      phase('hold', 'Hold', 4),
    ]),
    about: 'Four equal counts: in, hold, out, hold. Even breathing can help your body settle when you feel tense.',
    review: 'draft',
  },
  {
    id: '478-breath',
    title: '4-7-8 breath',
    shortTitle: '4-7-8',
    summary: 'A gentle reset before sleep or stress',
    category: 'breathing',
    icon: 'wind',
    layout: 'breath',
    rounds: 6,
    steps: breath([phase('in', 'Breathe in', 4), phase('hold', 'Hold', 7), phase('out', 'Breathe out', 8)]),
    about: 'In for 4, hold for 7, out slowly for 8. The long out-breath helps you slow down. If the hold feels too long, breathe normally and rejoin the next round.',
    review: 'draft',
  },
  {
    id: 'calm-breath',
    title: 'Calm breath 5-5',
    shortTitle: 'Calm 5-5',
    summary: 'Easy, steady rhythm for beginners',
    category: 'breathing',
    icon: 'wind',
    layout: 'breath',
    rounds: 18,
    steps: breath([phase('in', 'Breathe in', 5), phase('out', 'Breathe out', 5)]),
    about: 'In for 5, out for 5, with no holds. A good place to start.',
    review: 'draft',
  },
  {
    id: 'grounding-54321',
    title: '5-4-3-2-1',
    summary: 'Notice the room around you',
    category: 'grounding',
    icon: 'eye',
    layout: 'prompts',
    estimatedMinutes: 5,
    steps: [
      sense('see', 5, 'See', 'Name 5 things you can see', 'Look around slowly. Say or type each one. There are no wrong answers.', 'Next sense: Feel', 'Type one thing you see'),
      sense('feel', 4, 'Feel', 'Name 4 things you can feel', 'Your feet on the floor, your clothes, the air on your skin.', 'Next sense: Hear', 'Type one thing you feel'),
      sense('hear', 3, 'Hear', 'Name 3 things you can hear', 'Near or far. A fan, traffic, your own breath.', 'Next sense: Smell', 'Type one thing you hear'),
      sense('smell', 2, 'Smell', 'Name 2 things you can smell', 'If nothing comes, think of a smell you like.', 'Next sense: Taste', 'Type one thing you smell'),
      sense('taste', 1, 'Taste', 'Name 1 thing you can taste', 'Or one thing you like about yourself.', 'Finish', 'Type one thing you taste'),
    ],
    about: 'Bringing your attention to your senses can help when thoughts are racing. What you type stays on this screen and is not saved.',
    review: 'draft',
  },
  {
    id: 'body-scan',
    title: 'Body scan',
    heading: 'Soften from head to toe',
    summary: 'Guided audio, head to toe',
    category: 'grounding',
    icon: 'headphones',
    layout: 'audio',
    audio: { packId: 'body-scan-en', sizeMb: 9 },
    steps: [
      { id: 'head', title: 'Head and jaw', seconds: 120, body: 'Unclench your jaw. Let your forehead go smooth.' },
      { id: 'neck', title: 'Neck and shoulders', seconds: 120, body: 'Let your shoulders drop away from your ears. Breathe out slowly.' },
      { id: 'chest', title: 'Chest and arms', seconds: 120, body: 'Notice your chest rise and fall. Let your arms feel heavy.' },
      { id: 'belly', title: 'Belly', seconds: 120, body: 'Let your belly be soft. There is nothing to fix.' },
      { id: 'legs', title: 'Legs and feet', seconds: 120, body: 'Feel the weight of your legs. Notice where your feet touch the floor.' },
    ],
    about: 'Move your attention slowly through your body and let each part soften.',
    review: 'draft',
  },
  {
    id: 'muscle-relaxation',
    title: 'Muscle relaxation',
    summary: 'Tense and release, step by step',
    category: 'grounding',
    icon: 'heart',
    layout: 'steps',
    steps: [
      tenseRelease('feet', 'Feet', 'Curl your toes', 'Curl them gently, then let them spread out.'),
      tenseRelease('legs', 'Legs', 'Press your knees together', 'Feel your thighs work, then let your legs go loose.'),
      tenseRelease('hands', 'Hands', 'Clench both fists', 'Squeeze gently, then let go on the next beat.'),
      tenseRelease('arms', 'Arms and shoulders', 'Lift your shoulders to your ears', 'Hold them up, then let them drop.'),
      tenseRelease('belly', 'Belly', 'Tighten your belly', 'Pull it in a little, then let it soften.'),
      tenseRelease('neck', 'Neck', 'Press your chin down', 'Tuck it towards your chest, then lift it back slowly.'),
      tenseRelease('face', 'Face', 'Scrunch your face', 'Squeeze your eyes and nose, then let your face go smooth.'),
      tenseRelease('body', 'Whole body', 'Tense everything at once', 'Hold for a moment, then let your whole body sink.'),
    ],
    about: 'Tense each muscle group gently, never to the point of pain, then let it go. Skip any part that hurts or is injured.',
    review: 'draft',
  },
];

export const exerciseById: Record<string, Exercise> = Object.fromEntries(exercises.map((e) => [e.id, e]));

/** Library sections in Figma order. Body scan and muscle relaxation sit under Grounding. */
export const librarySections: { title: string; category: Exercise['category'] }[] = [
  { title: 'Breathing', category: 'breathing' },
  { title: 'Grounding', category: 'grounding' },
  { title: 'Thinking exercises', category: 'cbt' },
];
