import { exerciseById } from '../content';
import { exerciseMinutes } from '../engine';
import { suggestedBreathing, suggestedMoments } from '../suggestion';

describe('suggested breathing exercise', () => {
  it('shows the length of the script it opens', () => {
    const exercise = exerciseById[suggestedBreathing.id];
    expect(exercise).toBeDefined();
    expect(suggestedBreathing.title).toBe(`Box breathing, ${exerciseMinutes(exercise)} min`);
    expect(suggestedBreathing.title).toBe('Box breathing, 4 min');
  });
});

describe('exercises on Today', () => {
  it('open real exercises and show their real length', () => {
    for (const m of suggestedMoments) {
      expect(exerciseById[m.id]).toBeDefined();
      expect(m.detail).toContain(`${exerciseMinutes(exerciseById[m.id])} min`);
    }
  });
});
