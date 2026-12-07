import { exerciseById, exercises } from '../content';
import {
  buildTimeline,
  exerciseMinutes,
  initialRunState,
  minutesPhrase,
  nextStep,
  positionMs,
  prevStep,
  secondsLeft,
  seekTo,
  tick,
  timedLengthMs,
  type RunState,
} from '../engine';
import type { Exercise } from '../types';

const running = (s: Partial<RunState> = {}): RunState => ({ ...initialRunState, status: 'running', ...s });

describe('exercise content', () => {
  it('ships the six Flow 4 exercises, all still drafts awaiting clinical review', () => {
    expect(exercises.map((e) => e.id)).toEqual([
      'box-breathing',
      '478-breath',
      'calm-breath',
      'grounding-54321',
      'body-scan',
      'muscle-relaxation',
    ]);
    expect(exercises.every((e) => e.review === 'draft')).toBe(true);
  });

  it('works out library lengths from the timings', () => {
    expect(exerciseMinutes(exerciseById['box-breathing'])).toBe(4);
    expect(exerciseMinutes(exerciseById['calm-breath'])).toBe(3);
    expect(exerciseMinutes(exerciseById['body-scan'])).toBe(10);
    expect(exerciseMinutes(exerciseById['grounding-54321'])).toBe(5);
  });
});

describe('timeline engine', () => {
  const box = buildTimeline(exerciseById['box-breathing']);

  it('repeats breathing phases for every round', () => {
    expect(box).toHaveLength(15 * 4);
    expect(box[4]).toMatchObject({ round: 1, phaseIndex: 0 });
    expect(timedLengthMs(box)).toBe(15 * 16000);
  });

  it('moves through phases as time passes and counts down', () => {
    let s = tick(running(), box, 4500);
    expect(s.index).toBe(1);
    expect(box[s.index].phase?.cue).toBe('Hold');
    expect(secondsLeft(s, box)).toBe(4);
    s = tick(s, box, 8000);
    expect(s.index).toBe(3);
  });

  it('does not move while paused, and completes at the end', () => {
    expect(tick({ ...running(), status: 'paused' }, box, 99999).index).toBe(0);
    expect(tick(running(), box, timedLengthMs(box) + 1).status).toBe('complete');
  });

  it('waits on prompt steps until Next', () => {
    const g = buildTimeline(exerciseById['grounding-54321']);
    const s = tick(running(), g, 600000);
    expect(s.index).toBe(0);
    expect(nextStep(s, g).index).toBe(1);
    expect(nextStep(running({ index: 4 }), g).status).toBe('complete');
  });

  it('skips a whole step, and goes back to the start of a step then the previous one', () => {
    const pmr = buildTimeline(exerciseById['muscle-relaxation']);
    const into = tick(running(), pmr, 7000); // second phase of step 1
    const next = nextStep(into, pmr);
    expect(pmr[next.index].stepIndex).toBe(1);
    const back = prevStep(tick(next, pmr, 3000), pmr);
    expect(back.index).toBe(next.index);
    expect(pmr[prevStep(back, pmr).index].stepIndex).toBe(0);
  });

  it('seeks for -15s / +15s and clamps to the exercise', () => {
    const scan = buildTimeline(exerciseById['body-scan']);
    const s = seekTo(running(), scan, 130000);
    expect(s.index).toBe(1);
    expect(positionMs(s, scan)).toBe(130000);
    expect(positionMs(seekTo(s, scan, -5000), scan)).toBe(0);
    expect(seekTo(s, scan, 10 ** 9).status).toBe('running');
  });

  it('plays a CBT-style exercise (prompts then a timed step) with no new screen code', () => {
    const cbt: Exercise = {
      id: 'worry-time',
      title: 'Worry time',
      summary: 'Park worries for later',
      category: 'cbt',
      icon: 'clock',
      layout: 'prompts',
      review: 'draft',
      steps: [
        { id: 'list', title: 'Write down what is worrying you', prompt: { count: 3, placeholder: 'A worry', fieldLabel: 'Worry' } },
        { id: 'settle', title: 'Breathe and let them wait', seconds: 30 },
      ],
    };
    const tl = buildTimeline(cbt);
    expect(tl.map((s) => s.durationMs)).toEqual([null, 30000]);
    const s = tick(nextStep(running(), tl), tl, 31000);
    expect(s.status).toBe('complete');
  });
});

describe('minutesPhrase', () => {
  it('reads naturally', () => {
    expect(minutesPhrase(20)).toBe('under a minute');
    expect(minutesPhrase(70)).toBe('1 minute');
    expect(minutesPhrase(360)).toBe('6 minutes');
  });
});
