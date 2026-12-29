import type { TextStyle, ViewStyle } from 'react-native';

/**
 * "Steady Ground" design tokens (docs/design-system.md, PR #4).
 *
 * Components read these through `useTheme()` so they follow the active theme
 * (light, or high contrast for the PRD's high contrast mode). Code outside
 * React can import `themes.light` directly.
 *
 * Every value here is named in the design system document. Add a token there
 * first, then here, rather than putting a raw value in a component.
 */

/* -------------------------------------------------------------------------- */
/* Colour                                                                     */
/* -------------------------------------------------------------------------- */

export type ThemeColors = {
  // Brand
  pine: string;
  pine800: string;
  /** Raised panel inside a pine-800 card (check-in detail, today in the week). */
  pineRaised: string;
  green700: string;
  green600: string;
  green100: string;
  greenSoft: string;
  mint: string;
  cream: string;
  /** Soft blue tint for calming suggestions on Today (breathing). */
  calm: string;
  // Neutrals
  ink: string;
  inkMuted: string;
  surface: string;
  surfaceSunken: string;
  border: string;
  borderStrong: string;
  disabledBg: string;
  // Help and status
  helpBg: string;
  helpBorder: string;
  helpInk: string;
  helpIcon: string;
  warningInk: string;
  danger: string;
  dangerSoft: string;
  onPrimary: string;
  onDarkMuted: string;
  // Mood scale (fills behind a face drawn in ink)
  moodGreat: string;
  moodGood: string;
  moodOkay: string;
  moodLow: string;
  moodRough: string;
  // Interaction
  focus: string;
  focusOnDark: string;
  /** Pressed overlay on light surfaces: ink at 8%. */
  pressedOverlay: string;
  /** Scrim behind sheets: ink at 40%. */
  scrim: string;
};

export const lightColors: ThemeColors = {
  pine: '#022317',
  pine800: '#063E2C',
  pineRaised: '#14513C',
  green700: '#0C5941',
  green600: '#127455',
  green100: '#D8F3E6',
  greenSoft: '#EDF6F1',
  mint: '#BFFEE2',
  cream: '#F1EFE8',
  calm: '#E3EEF6',

  ink: '#0B1F22',
  inkMuted: '#5F6B72',
  surface: '#FFFFFF',
  surfaceSunken: '#F8FAFB',
  border: '#E2E2E2',
  borderStrong: '#7D878D',
  disabledBg: '#EEF1F2',

  helpBg: '#FEF3C7',
  helpBorder: '#F0D98A',
  helpInk: '#3D2A00',
  helpIcon: '#7A5200',
  warningInk: '#5A3D00',
  danger: '#B42318',
  dangerSoft: '#FAEEEE',
  onPrimary: '#FFFFFF',
  onDarkMuted: '#A7C9BB',

  moodGreat: '#BFFEE2',
  moodGood: '#D8F3E6',
  moodOkay: '#FEF3C7',
  moodLow: '#FDE4D2',
  moodRough: '#FBD5D5',

  focus: '#0C5941',
  focusOnDark: '#BFFEE2',
  pressedOverlay: 'rgba(11,31,34,0.08)',
  scrim: 'rgba(11,31,34,0.4)',
};

/** Text reaches 7:1, control edges 3:1, card edges become visible. */
export const highContrastColors: ThemeColors = {
  ...lightColors,
  pine800: '#022317',
  pineRaised: '#063E2C',
  green600: '#0C5941',
  inkMuted: '#3A464C',
  surfaceSunken: '#FFFFFF',
  border: '#5F6B72',
  borderStrong: '#3A464C',
  helpBorder: '#7A5200',
  danger: '#8F1D14',
  onDarkMuted: '#C9E4D8',
  pressedOverlay: 'rgba(11,31,34,0.12)',
};

export type ColorName = keyof ThemeColors;

/* -------------------------------------------------------------------------- */
/* Spacing, sizes, radius                                                     */
/* -------------------------------------------------------------------------- */

/** 4dp base, 8dp rhythm. The key times 4 is the value: spacing[4] = 16. */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export type SpacingKey = keyof typeof spacing;

export const sizes = {
  /** Smallest touch target (hit area). */
  tapMin: 48,
  controlHeight: 48,
  /** The single main action at the bottom of a full-screen step. */
  controlHeightLg: 56,
  iconSm: 20,
  iconMd: 24,
  iconDisc: 40,
  /** Selection control indicators (checkbox, radio). */
  indicator: 24,
  /** Hairline and focus ring widths. */
  hairline: 1,
  strokeStrong: 1.5,
  focusRing: 2,
} as const;

export const radii = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

/* -------------------------------------------------------------------------- */
/* Typography                                                                 */
/* -------------------------------------------------------------------------- */

export const fonts = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semiBold: 'DMSans_600SemiBold',
  /** Kept loaded for the legacy Figma bold headings until screens move to title styles. */
  bold: 'DMSans_700Bold',
  wordmark: 'Fraunces_700Bold',
} as const;

type TextToken = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight' | 'letterSpacing' | 'fontVariant'>;

/** Nothing under 16sp (PRD v1.2). Hierarchy comes from weight, colour and space. */
export const textStyles = {
  numeral: {
    fontFamily: fonts.semiBold,
    fontSize: 48,
    lineHeight: 56,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  display: { fontFamily: fonts.semiBold, fontSize: 32, lineHeight: 40, letterSpacing: -0.4 },
  title1: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 32, letterSpacing: -0.2 },
  title2: { fontFamily: fonts.semiBold, fontSize: 20, lineHeight: 28, letterSpacing: 0 },
  title3: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 26, letterSpacing: 0 },
  bodyLg: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, letterSpacing: 0 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  label: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  labelStrong: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  caption: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
} as const satisfies Record<string, TextToken>;

export type TextStyleName = keyof typeof textStyles;

/* -------------------------------------------------------------------------- */
/* Motion and elevation                                                       */
/* -------------------------------------------------------------------------- */

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
  /** Show a spinner only after this wait. */ spinnerDelay: 400,
} as const;

export const elevation = {
  none: {},
  /** Bottom sheets. */
  sheet: {
    shadowColor: '#0B1F22',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  /** The floating Get help pill over scrolling content. */
  float: {
    shadowColor: '#0B1F22',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
} as const satisfies Record<string, ViewStyle>;

/* -------------------------------------------------------------------------- */
/* Theme                                                                      */
/* -------------------------------------------------------------------------- */

export type ThemeMode = 'light' | 'highContrast';

export type Theme = {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  sizes: typeof sizes;
  radii: typeof radii;
  text: typeof textStyles;
  fonts: typeof fonts;
  motion: typeof motion;
  elevation: typeof elevation;
};

function buildTheme(mode: ThemeMode, colors: ThemeColors): Theme {
  return { mode, colors, spacing, sizes, radii, text: textStyles, fonts, motion, elevation };
}

export const themes: Record<ThemeMode, Theme> = {
  light: buildTheme('light', lightColors),
  highContrast: buildTheme('highContrast', highContrastColors),
};
