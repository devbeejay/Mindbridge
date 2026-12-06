/** Spacing, sizing and radius tokens from the Figma "Space", "Size" and "Radius" collections. */
export const space = {
  zero: 0,
  px: 1,
  xxs: 2,
  xs2: 4,
  xs: 8,
  sm: 12,
  base: 16,
  md: 20,
  lg: 24,
  xl: 28,
  xl2: 32,
  xl3: 40,
  xl4: 48,
  xl5: 60,
  xl6: 72,
} as const;

export const size = {
  zero: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  base: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const radius = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 8,
  xl: 12,
  '2xl': 16,
  '3xl': 24,
  '4xl': 32,
  '5xl': 48,
  full: 999,
} as const;

/**
 * Tap targets at least 48 x 48 (docs/design-system.md, Android guidance).
 * Figma's handoff notes asked for 44; 48 is the stricter of the two.
 */
export const minTapTarget = 48;
