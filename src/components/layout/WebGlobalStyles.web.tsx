import { colors, lightColors } from '@/theme';

/**
 * Web-only rules that React Native styles can't express.
 *
 * Focus ring (docs/design-system.md, Interaction states): 2px in green-700,
 * 2px away from the edge, shown for keyboard focus (:focus-visible) and never
 * removed. Mouse and touch clicks don't show it, so the ring means "you are
 * here" only for people who navigate with a keyboard or switch.
 */
const css = `
:focus:not(:focus-visible) { outline: none; }
:focus-visible {
  outline: 2px solid ${colors.primary} !important;
  outline-offset: 2px;
}
[data-ondark="true"]:focus-visible { outline-color: ${lightColors.focusOnDark} !important; }
img, svg, video { max-width: 100%; }
`;

export function WebGlobalStyles() {
  return <style>{css}</style>;
}
