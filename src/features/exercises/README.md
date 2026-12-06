# Exercises (Figma Flow 4, F04/F05)

One generic player runs every exercise. Screens never hard-code an exercise:
`src/app/exercise/[id].tsx` looks the id up in `content.ts` and picks a layout.

| File | What it does |
|---|---|
| `types.ts` | Content model: exercise, steps, timed phases, prompts, audio pack |
| `content.ts` | The 6 launch exercises. **DRAFT scripts** awaiting clinical review |
| `engine.ts` | Pure timeline engine: build, tick, next/prev step, seek, countdown |
| `useExerciseRunner.ts` | Runs the engine on a timer; pauses when the app goes to the background |
| `usePlayerSession.tsx` | Shared player behaviour: save the session, haptics, "End this session?" |
| `session.ts` | Saves a run (`src/services/exercises`) and opens Session complete; practice streak |

Layouts (`src/components/exercises/players`):

- `breath`: dark breathing circle with rounds (Box, 4-7-8, Calm 5-5)
- `steps`: countdown ring, Up next, previous/next (Muscle relaxation)
- `audio`: zones, captions, scrubber, -15s/+15s, plus download states (Body scan)
- `prompts`: one question per step with answer fields (5-4-3-2-1)

## Adding an exercise (for example the 8 CBT exercises)

Add an entry to `exercises` in `content.ts`. No new screen is needed.

```ts
{
  id: 'thought-record',
  title: 'Thought record',
  summary: 'Look at a thought from another side',
  category: 'cbt',             // shows under "Thinking exercises" in the library
  icon: 'book',
  layout: 'prompts',
  estimatedMinutes: 8,
  review: 'draft',
  steps: [
    { id: 'situation', label: 'Situation', title: 'What happened?', prompt: { count: 1, placeholder: 'Where, when, who', fieldLabel: 'Situation' } },
    { id: 'thought', label: 'Thought', title: 'What went through your mind?', prompt: { count: 1, placeholder: 'The thought', fieldLabel: 'Thought' } },
    { id: 'pause', title: 'Take three slow breaths', seconds: 20 },
  ],
}
```

- Prompt steps wait for Next. Timed steps (`seconds` or `phases`) run on the timer.
- Answers typed into prompts are not saved. Only the session (exercise, time, how you feel) is.
- `audio` is optional. The text captions always work offline; with a pack, the
  player first checks it is on the phone and offers a one-time download.

## Clinical review

Every script is `review: 'draft'`. A licensed clinical psychologist must review
the wording, timings and cautions (PRD v1.2 section 8) before launch. Preview
builds show a note in the library while any exercise is still a draft.

## Not done yet

- Audio: `AudioPackService` is a placeholder (no recordings). Swap in
  expo-file-system + expo-audio behind the same interface.
- Guided voice switch is disabled until recordings exist.
- Grounding mic button (Figma) is left out, as in the journal.
