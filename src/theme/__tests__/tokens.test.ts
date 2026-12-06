import { highContrastColors, lightColors, textStyles, type ThemeColors } from '../tokens';

/** WCAG 2.1 relative luminance contrast. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Pair = [keyof ThemeColors, keyof ThemeColors];

const textPairs: Pair[] = [
  ['ink', 'surface'],
  ['ink', 'surfaceSunken'],
  ['inkMuted', 'surface'],
  ['inkMuted', 'surfaceSunken'],
  ['inkMuted', 'greenSoft'],
  ['inkMuted', 'disabledBg'],
  ['green700', 'surface'],
  ['green700', 'greenSoft'],
  ['onPrimary', 'green700'],
  ['onPrimary', 'danger'],
  ['danger', 'surface'],
  ['danger', 'dangerSoft'],
  ['helpInk', 'helpBg'],
  ['warningInk', 'helpBg'],
  ['onDarkMuted', 'pine800'],
];

const controlEdges: Pair[] = [
  ['borderStrong', 'surface'],
  ['borderStrong', 'surfaceSunken'],
  ['focus', 'surface'],
];

describe('Steady Ground colour tokens', () => {
  test.each(textPairs)('light: %s on %s reaches 4.5:1', (fg, bg) => {
    expect(contrast(lightColors[fg], lightColors[bg])).toBeGreaterThanOrEqual(4.5);
  });

  test.each(textPairs)('high contrast: %s on %s reaches 7:1', (fg, bg) => {
    expect(contrast(highContrastColors[fg], highContrastColors[bg])).toBeGreaterThanOrEqual(7);
  });

  test.each(controlEdges)('light: control edge %s on %s reaches 3:1', (fg, bg) => {
    expect(contrast(lightColors[fg], lightColors[bg])).toBeGreaterThanOrEqual(3);
  });

  test('high contrast makes card edges visible (3:1)', () => {
    expect(contrast(highContrastColors.border, highContrastColors.surface)).toBeGreaterThanOrEqual(3);
  });

  test('no text style is under 16sp', () => {
    Object.values(textStyles).forEach((s) => expect(s.fontSize).toBeGreaterThanOrEqual(16));
  });
});
