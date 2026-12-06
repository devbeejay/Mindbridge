/**
 * Responsive layout tokens. Mobile first: every value below starts from the
 * phone layout, and wider screens only add room, columns or a side nav.
 *
 * Device classes (Roseline, 6 Dec 2026):
 * - mobile   under 834, designed at 390 (as in Figma), still checked down to 320
 * - tablet   834 to 1279
 * - desktop  1280 to 1440; wider windows keep the 1440 layout, centred
 *
 * Inside mobile, docs/design-system.md (PR #4) splits "compact" (under 360)
 * from "regular" (360 and up): compact phones get 16 side margins instead of
 * 20, and a few parts shrink (mood faces, the greeting).
 *
 * Widths are density-independent pixels (dp on Android, pt on iOS, CSS px on
 * the web), so the same numbers hold on every target.
 */
export const breakpoints = {
  /** Smallest phone we support (older and low-cost Android). */
  min: 320,
  /** Most current Android phones start here. */
  regular: 360,
  /** The mobile design width (Figma frames are 390 wide). */
  mobileDesign: 390,
  tablet: 834,
  desktop: 1280,
  /** Large desktop: the side nav and the content column stop growing. */
  wide: 1440,
} as const;

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';
export type NavPlacement = 'bottom' | 'rail' | 'sidebar';

export type Layout = {
  /** Window width the values were worked out from. */
  width: number;
  device: DeviceClass;
  /** Under 360 wide: the tightest phones. */
  compact: boolean;
  /** Side margin for screen content. */
  margin: number;
  /** Space between grid columns and side-by-side cards. */
  gutter: number;
  /** Columns in the layout grid (4 on phones, 8 on tablets, 12 on desktop). */
  columns: number;
  /** Where the five main tabs go. */
  nav: NavPlacement;
  /** Width the side nav takes from the window (0 with the bottom bar). */
  navWidth: number;
  /** Max width of one reading column, including its side margins. */
  readingWidth: number;
  /** Max width of dashboard screens such as Today (two columns on tablet and desktop), including margins. */
  wideWidth: number;
  /** Multiplier for display and heading sizes only. Body text never scales down or up here. */
  headingScale: number;
};

export const sideNavWidth = { rail: 96, sidebar: 256 } as const;

/** 560 of content (design system "Max 560") plus the side margins. */
const READING_CONTENT = 560;
const WIDE_CONTENT = 1040;
/** Tablets: room for two cards side by side (about 300 each) on dashboard screens. */
const TABLET_WIDE_CONTENT = 720;

export function deviceClassFor(width: number): DeviceClass {
  if (width >= breakpoints.desktop) return 'desktop';
  if (width >= breakpoints.tablet) return 'tablet';
  return 'mobile';
}

/** Pure, so it can be unit tested and used outside React. */
export function getLayout(width: number): Layout {
  const device = deviceClassFor(width);
  const compact = width < breakpoints.regular;

  if (device === 'desktop') {
    const margin = 32;
    return {
      width,
      device,
      compact,
      margin,
      gutter: 24,
      columns: 12,
      nav: 'sidebar',
      navWidth: sideNavWidth.sidebar,
      readingWidth: READING_CONTENT + margin * 2,
      wideWidth: WIDE_CONTENT + margin * 2,
      headingScale: 1.2,
    };
  }
  if (device === 'tablet') {
    const margin = 24;
    return {
      width,
      device,
      compact,
      margin,
      gutter: 16,
      columns: 8,
      nav: 'rail',
      navWidth: sideNavWidth.rail,
      readingWidth: READING_CONTENT + margin * 2,
      wideWidth: TABLET_WIDE_CONTENT + margin * 2,
      headingScale: 1.1,
    };
  }
  const margin = compact ? 16 : 20;
  return {
    width,
    device,
    compact,
    margin,
    gutter: 12,
    columns: 4,
    nav: 'bottom',
    navWidth: 0,
    // Phones are always narrower than this, so content stays fluid. Large
    // phones in landscape (up to 833) still get one centred column.
    readingWidth: READING_CONTENT + margin * 2,
    wideWidth: READING_CONTENT + margin * 2,
    headingScale: 1,
  };
}

/** Scale a heading size for the device, rounded to whole pixels. Never goes under the 16sp floor. */
export function scaleHeading(size: number, layout: Pick<Layout, 'headingScale'>): number {
  return Math.max(16, Math.round(size * layout.headingScale));
}
