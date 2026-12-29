import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Line icons for Flow 8 rows that the exported Figma set does not have.
 * Same 2px round stroke as the Figma icons, drawn on a 24 grid.
 */
const shapes = {
  globe: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  download: <Path d="M20 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3M8 10l4 4 4-4M12 14V4" />,
  signOut: <Path d="M9 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3M15 16l4-4-4-4M19 12H9" />,
  pencil: <Path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM14.5 6.5l3 3" />,
  trash: <Path d="M4 7h16M18 7v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M10 11v5M14 11v5" />,
  contact: (
    <>
      <Circle cx={9} cy={8} r={3.5} />
      <Path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M16 11l2 2 4-4" />
    </>
  ),
} as const;

export type AccountIconName = keyof typeof shapes;

export function AccountIcon({ name, color, size = 20 }: { name: AccountIconName; color: string; size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      {shapes[name]}
    </Svg>
  );
}
