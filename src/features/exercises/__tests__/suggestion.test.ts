import { exerciseById } from '../content';
import { exerciseMinutes } from '../engine';
import { suggestedBreathing } from '../suggestion';

describe('suggested breathing exercise', () => {
  it('shows the length of the script it opens', () => {
    const exercise = exerciseById[suggestedBreathing.id];
    expect(exercise).toBeDefined();
    expect(suggestedBreathing.title).toBe(`Box breathing, ${exerciseMinutes(exercise)} min`);
    expect(suggestedBreathing.title).toBe('Box breathing, 4 min');
  });
});
