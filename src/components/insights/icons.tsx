import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

/**
 * Icons exported as SVG from Figma Flow 5 (Insights and streaks, section
 * 434:1063). Kept apart from FlowIcon so this flow adds no lines to that
 * shared file. Every stroke takes `color`.
 */
const svgs = {
  // icon/flame (351:985), the larger flame on the streak card and streak detail.
  flame: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 14.5C9.16304 14.5 9.79893 14.2366 10.2678 13.7678C10.7366 13.2989 11 12.663 11 12C11 10.62 10.5 10 10 9C8.928 6.857 9.776 4.946 12 3C12.5 5.5 14 7.9 16 9.5C18 11.1 19 13 19 15C19 15.9193 18.8189 16.8295 18.4672 17.6788C18.1154 18.5281 17.5998 19.2997 16.9497 19.9497C16.2997 20.5998 15.5281 21.1154 14.6788 21.4672C13.8295 21.8189 12.9193 22 12 22C11.0807 22 10.1705 21.8189 9.32122 21.4672C8.47194 21.1154 7.70026 20.5998 7.05025 19.9497C6.40024 19.2997 5.88463 18.5281 5.53284 17.6788C5.18106 16.8295 5 15.9193 5 15C5 13.847 5.433 12.706 6 12C6 12.663 6.26339 13.2989 6.73223 13.7678C7.20107 14.2366 7.83696 14.5 8.5 14.5Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="C"/></svg>`,
  // icon/trend (351:934)
  trend: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.8337 4.08334L7.87533 9.04168L4.95866 6.12501L1.16699 9.91668M12.8337 7.58334V4.08334H9.33366" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="C"/></svg>`,
  // Icon/check (375:1051), first-week progress circles.
  check: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.33301 8L6.66634 11.3333L12.6663 4.66667" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="C"/></svg>`,
  // icon/sparkles (351:1132)
  sparkles: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.42539 3.29999L8.25039 5.99999L10.9504 6.82499L8.25039 7.64999L7.42539 10.5L6.60039 7.64999L3.90039 6.82499L6.60039 5.99999L7.42539 3.29999ZM13.5004 10.5L14.0254 12.225L15.7504 12.75L14.0254 13.275L13.5004 15L12.9754 13.275L11.2504 12.75L12.9754 12.225L13.5004 10.5Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="C"/></svg>`,
} as const;

export type InsightsIconName = keyof typeof svgs;

/** Decorative icon, hidden from screen readers. `flip` turns the trend arrow downwards. */
export function InsightsIcon({ name, color, size, flip }: { name: InsightsIconName; color: string; size?: number; flip?: boolean }) {
  const xml = svgs[name].replaceAll('stroke="C"', `stroke="${color}"`);
  const s = size ?? Number(/width="(\d+)"/.exec(xml)?.[1] ?? 20);
  return (
    <View aria-hidden pointerEvents="none" style={flip ? { transform: [{ scaleY: -1 }] } : undefined}>
      <SvgXml xml={xml} width={s} height={s} />
    </View>
  );
}
