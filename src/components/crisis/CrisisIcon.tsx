import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

/*
 * Crisis-flow icons, drawn in the same 2dp rounded stroke style as FlowIcon.
 * Kept in their own file so parallel flows don't collide in FlowIcon.tsx;
 * fold them in once the stack is merged. Figma Flow 10 icons could not be
 * exported in this pass (Figma rate limit), so these are stand-ins.
 */
const S = (d: string) =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${d
    .split('|')
    .map((p) => `<path d="${p}" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('')}</svg>`;

const paths = {
  phone: S(
    'M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  ),
  message: S('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z|M8 9h8|M8 13h5'),
  plan: S('M9 3h6a1 1 0 0 1 1 1v2H8V4a1 1 0 0 1 1-1z|M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2|M9 12h6|M9 16h4'),
  close: S('M18 6 6 18|M6 6l12 12'),
  noSignal: S('M2 20h.01|M7 20v-4|M12 20v-8|M17 20V8|M22 4 14 12|M14 4l8 8'),
  phoneOff: S(
    'M10.7 13.3a16 16 0 0 0 3 2.4l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 4.18 2 2 0 0 1 5.1 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L9.1 9.91|M22 2 2 22',
  ),
  trash: S('M3 6h18|M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2|M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'),
  edit: S('M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'),
  sent: S('M22 2 11 13|M22 2l-7 20-4-9-9-4z'),
  plus: S('M12 5v14|M5 12h14'),
};

export type CrisisIconName = keyof typeof paths;

/** Decorative icon (hidden from screen readers). Pass it as a ListRow/Button icon element. */
export function CrisisIcon({ name, color, size = 22 }: { name: CrisisIconName; color: string; size?: number }) {
  return (
    <View aria-hidden pointerEvents="none">
      <SvgXml xml={paths[name].replace(/stroke="C"/g, `stroke="${color}"`)} width={size} height={size} />
    </View>
  );
}
