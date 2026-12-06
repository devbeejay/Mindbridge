import { View } from 'react-native';

import { useTheme } from '@/theme';

export type ProgressDotsProps = {
  count: number;
  /** Zero-based index of the current step. Clamped into range. */
  index: number;
  /** Spoken text. Default "Step 2 of 3". */
  accessibilityLabel?: string;
};

/**
 * Carousel and step dots. The current dot is longer as well as darker, so
 * position does not rely on colour alone.
 */
export function ProgressDots({ count, index, accessibilityLabel }: ProgressDotsProps) {
  const t = useTheme();
  const safeCount = Math.max(0, Math.floor(count));
  const current = Math.min(Math.max(0, index), Math.max(0, safeCount - 1));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? `Step ${current + 1} of ${safeCount}`}
      accessibilityValue={{ min: 1, max: safeCount, now: current + 1 }}
      style={{ flexDirection: 'row', justifyContent: 'center', gap: t.spacing[1] + 2 }}>
      {Array.from({ length: safeCount }, (_, i) => (
        <View
          key={i}
          style={{
            width: i === current ? 20 : 6,
            height: 6,
            borderRadius: 3,
            backgroundColor:
              i === current ? t.colors.green700 : t.mode === 'highContrast' ? t.colors.borderStrong : t.colors.border,
          }}
        />
      ))}
    </View>
  );
}
