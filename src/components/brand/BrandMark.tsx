import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { lightColors } from '@/theme';

/**
 * The MindBridge mark: an M drawn as a bridge, two towers with a cable slung
 * between them, holding a round "mind". Masters are in assets/brand; keep the
 * geometry here and there the same.
 */
const BRIDGE = 'M17 75V43A8.5 8.5 0 0 1 34 43A16 16 0 0 0 66 43A8.5 8.5 0 0 1 83 43V75';

type BrandMarkProps = {
  /** Width and height in px. */
  size: number;
  /** `tile`: on its own green tile, for light surfaces. `bare`: for brand green surfaces. */
  variant?: 'tile' | 'bare';
};

/** Decorative: put it next to the name or give the parent a label. Same colours in every theme. */
export function BrandMark({ size, variant = 'tile' }: BrandMarkProps) {
  const tile = variant === 'tile';
  return (
    <View aria-hidden pointerEvents="none">
      <Svg width={size} height={size} viewBox={tile ? '0 0 100 100' : '12 11.25 76 76'} fill="none">
        {tile && <Rect width={100} height={100} rx={28} fill={lightColors.green700} />}
        <Path d={BRIDGE} stroke={lightColors.onPrimary} strokeWidth={10} strokeLinecap="round" />
        <Circle cx={50} cy={28} r={9.5} fill={lightColors.mint} />
      </Svg>
    </View>
  );
}
