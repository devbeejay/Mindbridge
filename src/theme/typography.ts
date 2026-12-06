import type { TextStyle } from 'react-native';

/**
 * Type tokens from the Figma "Typography" collection and text styles.
 * Family: DM Sans, loaded with @expo-google-fonts/dm-sans in the root layout.
 *
 * Accessibility: PRD v1.2 (section on non-functional requirements) asks for a
 * 16sp minimum. Figma still uses 12 and 14 in places, and the PRD notes the
 * designs need updating. Until then, every text style below is clamped to
 * MIN_FONT_SIZE, and line heights are raised to keep the same rhythm.
 * Users' system font scale is respected (allowFontScaling stays on).
 */
export const MIN_FONT_SIZE = 16;

export const fontFamily = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semiBold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
} as const;

export type FontWeight = keyof typeof fontFamily;

/** Raw scale exactly as in Figma, before the 16sp floor. */
export const figmaTypeScale = {
  h5: { fontSize: 24, lineHeight: 30, letterSpacing: -0.15 },
  h6: { fontSize: 20, lineHeight: 24, letterSpacing: 0 },
  label1: { fontSize: 16, lineHeight: 22, letterSpacing: -0.18 },
  label2: { fontSize: 14, lineHeight: 20, letterSpacing: -0.16 },
  label3: { fontSize: 12, lineHeight: 16, letterSpacing: -0.12 },
  body1: { fontSize: 18, lineHeight: 28, letterSpacing: 0 },
  body2: { fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  body3: { fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  body4: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  caption1: { fontSize: 10, lineHeight: 12, letterSpacing: 0 },
  caption2: { fontSize: 9, lineHeight: 10, letterSpacing: 0 },
} as const;

export type TypeVariant = keyof typeof figmaTypeScale;

function clamp(style: { fontSize: number; lineHeight: number; letterSpacing: number }) {
  if (style.fontSize >= MIN_FONT_SIZE) return style;
  const ratio = style.lineHeight / style.fontSize;
  return {
    fontSize: MIN_FONT_SIZE,
    lineHeight: Math.round(MIN_FONT_SIZE * ratio),
    letterSpacing: style.letterSpacing,
  };
}

/** The scale the app uses: Figma values with the 16sp floor applied. */
export const typeScale = Object.fromEntries(
  Object.entries(figmaTypeScale).map(([k, v]) => [k, clamp(v)]),
) as Record<TypeVariant, Pick<TextStyle, 'fontSize' | 'lineHeight' | 'letterSpacing'>>;
