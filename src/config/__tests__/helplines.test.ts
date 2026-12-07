import { EMERGENCY, findHelpline, HELPLINES, primaryHelpline, shownHelplines } from '../helplines';

describe('helpline config', () => {
  it('never shows an unverified line', () => {
    expect(shownHelplines.every((h) => h.verified)).toBe(true);
    const mani = HELPLINES.find((h) => h.id === 'mani');
    expect(mani?.verified).toBe(false);
    expect(shownHelplines).not.toContain(mani);
  });

  it('cites at least two sources for every verified number', () => {
    for (const h of [EMERGENCY, ...shownHelplines]) {
      expect(h.sources.length).toBeGreaterThanOrEqual(2);
      expect(h.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('dials digits that match what is shown', () => {
    for (const h of [EMERGENCY, ...shownHelplines]) {
      expect(h.dial).toMatch(/^\d+$/);
      expect(h.display.replace(/\s/g, '')).toBe(h.dial);
    }
  });

  it('offers SURPIN first and finds lines by id', () => {
    expect(primaryHelpline.id).toBe('surpin');
    expect(findHelpline('emergency-112')).toBe(EMERGENCY);
    expect(findHelpline('mani')).toBeUndefined();
    expect(findHelpline(undefined)).toBeUndefined();
  });
});
