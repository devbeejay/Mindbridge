import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';

/**
 * Icons used by the exercise screens that the shared Figma icon set does not
 * have yet. Same style as the Figma set: 24 grid, 2px round strokes.
 * (Figma Flow 4 icons: icon/eye, icon/headphones, icon/x, icon/pause, icon/phone.)
 */
const paths = {
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  headphones: ['M3 18v-6a9 9 0 0 1 18 0v6', 'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v5ZM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3v5Z'],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  pause: ['M9 5v14', 'M15 5v14'],
  play: ['M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z'],
  phone: ['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z', 'M12 18h.01'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  restart: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
} as const;

export type ExtraIconName = keyof typeof paths;
export type ExerciseIconName = ExtraIconName | FlowIconName;

const FILLED: ExtraIconName[] = ['play'];

export function ExerciseIcon({ name, color, size = 20 }: { name: ExerciseIconName; color: string; size?: number }) {
  if (!(name in paths)) return <FlowIcon name={name as FlowIconName} color={color} size={size} />;
  const filled = FILLED.includes(name as ExtraIconName);
  return (
    <View aria-hidden pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {paths[name as ExtraIconName].map((d) => (
          <Path
            key={d}
            d={d}
            stroke={color}
            fill={filled ? color : 'none'}
            strokeWidth={filled ? 1.5 : 2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  );
}
