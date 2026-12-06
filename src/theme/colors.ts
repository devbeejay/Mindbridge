/**
 * Colour tokens pulled from the MindBridge Figma file
 * (file miBxWiVZEEcjTanMfYstzd, variable collection "Tailwind").
 *
 * `palette` mirrors the Figma variables one to one. `colors` holds the
 * semantic names the app should use. Some semantic colours are used in the
 * designs as raw hex values without a variable; those are marked below.
 */
export const palette = {
  brandPrimary: {
    50: '#F0F0FA',
    100: '#DBD9F2',
    200: '#BAB7E7',
    300: '#9D99DC',
    400: '#837DD2',
    500: '#6A63C6',
    600: '#534AB7',
    700: '#433AA1',
    800: '#2F2876',
    900: '#1A1548',
    950: '#0E0B30',
  },
  brandWellness: {
    50: '#BFFEE2',
    100: '#34F9BA',
    200: '#2BD7A0',
    300: '#24B98A',
    400: '#1D9E75',
    500: '#188C67',
    600: '#127455',
    700: '#0C5941',
    800: '#063E2C',
    900: '#022317',
    950: '#01150C',
  },
  surface: {
    50: '#FFFFFF',
    100: '#F8F8F8',
    200: '#E2E2E2',
    300: '#C9C9C9',
    400: '#ADADAD',
    500: '#919191',
    600: '#747474',
    700: '#565656',
    800: '#3A3A3A',
    900: '#1F1F1F',
    950: '#111111',
  },
  statusCrisis: {
    50: '#FAEEEE',
    100: '#F5D8D8',
    200: '#EEB5B5',
    300: '#E89494',
    400: '#E57372',
    500: '#E24B4A',
    600: '#C33E3D',
    700: '#992F2E',
    800: '#6C1E1E',
    900: '#3E0E0D',
    950: '#260606',
  },
  statusWarning: {
    50: '#FEEEE4',
    100: '#FED3B6',
    200: '#FDA84C',
    300: '#DD8C1E',
    400: '#BA7517',
    500: '#A56713',
    600: '#89550E',
    700: '#6B4108',
    800: '#4C2D04',
    900: '#2C1801',
    950: '#1C0E01',
  },
  /** Named "white" in Figma, but it is the warm cream/stone scale. */
  cream: {
    50: '#F1EFE8',
    100: '#EBE8DD',
    200: '#D8D4C7',
    300: '#C0BDB1',
    400: '#A6A399',
    500: '#8B8880',
    600: '#6F6D66',
    700: '#54524C',
    800: '#393733',
    900: '#1F1E1B',
    950: '#11110F',
  },
} as const;

export const colors = {
  // Brand
  primary: palette.brandWellness[700],
  primaryDark: palette.brandWellness[900],
  primarySoft: '#EDF6F1', // raw hex in designs (Button/soft, selected rows)
  primaryTint: palette.brandWellness[50], // active tab pill

  primaryOnDark: '#147354', // raw hex in designs: icon circle on a selected card
  primaryTintText: palette.brandWellness[50], // secondary text on a selected (dark green) card
  heading: palette.brandWellness[900], // titles and strong text in Flow 1

  // Surfaces
  background: palette.surface[50],
  surfaceMuted: palette.surface[100], // segmented control, info note, locked rows
  tileMuted: '#ECECEC', // raw hex in designs: icon tile on a locked row
  appleButton: '#0B1F22', // raw hex in designs: Continue with Apple

  backgroundAlt: '#F8FAFB', // raw hex in designs
  border: palette.surface[200],

  // Text
  text: '#0B1F22', // raw hex in designs: main ink colour
  textMuted: '#5F6B72', // raw hex in designs: secondary text, inactive tabs
  textOnPrimary: '#FFFFFF',
  textNavActive: palette.brandWellness[900],
  textSubtle: palette.surface[600], // divider labels
  placeholder: palette.surface[500],
  inputBorderStrong: palette.surface[500],

  // Danger (destructive buttons, emergency call). Raw hex in designs.
  danger: '#B42318',
  dangerSoft: palette.statusCrisis[50],

  // Get help pill (raw hex in designs)
  helpBackground: '#FEF3C7',
  helpBorder: '#F0D98A',
  helpText: '#3D2A00',
  helpIcon: '#7A5200',

  // Flow 2 mood faces, best to worst (raw hex in designs except Great).
  moodGreat: palette.brandWellness[50],
  moodGood: '#D8F3E6',
  moodOkay: '#FEF3C7',
  moodLow: '#FDE4D2',
  moodRough: '#FBD5D5',
  tagWarningText: '#5A3D00', // amber tag text, e.g. "Heavy workload"
} as const;

export type ColorToken = keyof typeof colors;
