import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Icons for Flow 7 that FlowIcon doesn't have yet. Drawn on a 24 grid with the
 * same 2dp round strokes as the Figma set (icon/x, card, bank, hash, phone,
 * minus, check-circle). Kept in their own file so FlowIcon, which other flows
 * also extend, doesn't change. Replace with Figma exports when convenient.
 */
export type PayIconName = 'close' | 'card' | 'bank' | 'hash' | 'phone' | 'minus' | 'checkBold' | 'alertCircle' | 'refresh' | 'school';

export function PayIcon({ name, color, size = 20 }: { name: PayIconName; color: string; size?: number }) {
  const s = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {name === 'close' && <Path d="M18 6 6 18M6 6l12 12" {...s} />}
      {name === 'card' && (
        <>
          <Rect x={2.5} y={5} width={19} height={14} rx={2} {...s} />
          <Path d="M2.5 10h19" {...s} />
        </>
      )}
      {name === 'bank' && <Path d="M3 10h18M12 3l9 5H3l9-5ZM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18" {...s} />}
      {name === 'hash' && <Path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" {...s} />}
      {name === 'phone' && (
        <>
          <Rect x={6} y={2.5} width={12} height={19} rx={2} {...s} />
          <Path d="M11 18h2" {...s} />
        </>
      )}
      {name === 'minus' && <Path d="M6 12h12" {...s} />}
      {name === 'checkBold' && <Path d="M20 6 9 17l-5-5" {...s} strokeWidth={3} />}
      {name === 'alertCircle' && (
        <>
          <Circle cx={12} cy={12} r={9.5} {...s} />
          <Path d="M12 7.5v5.5M12 16.5v.01" {...s} />
        </>
      )}
      {name === 'refresh' && <Path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" {...s} />}
      {name === 'school' && <Path d="M22 9 12 4 2 9l10 5 10-5ZM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6" {...s} />}
    </Svg>
  );
}
