import { View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import type { MoodId } from '@/services/checkins';
import { useTheme, type ColorName } from '@/theme';

const faceIcon: Record<MoodId, FlowIconName> = {
  great: 'faceGreat',
  good: 'faceGood',
  okay: 'faceOkay',
  low: 'faceLow',
  rough: 'faceRough',
};

const moodColor: Record<MoodId, ColorName> = {
  great: 'moodGreat',
  good: 'moodGood',
  okay: 'moodOkay',
  low: 'moodLow',
  rough: 'moodRough',
};

/**
 * Round mood face, drawn in ink on its mood colour. Figma sizes: 52 on Home,
 * 96 on Saved and Rough day, 72 on Detail saved, 48 after check-in.
 * Selected (design system "Mood picker"): a 2dp green-700 ring with a 2dp gap.
 * The ring space is always reserved, so selecting never shifts the row.
 */
export function MoodFace({
  mood,
  size = 52,
  selected = false,
  onDark = false,
  featureScale = 0.58,
}: {
  mood: MoodId;
  size?: number;
  selected?: boolean;
  /** On a dark card the selected ring is mint. */
  onDark?: boolean;
  /** Eyes and mouth against the disc. Raise it where the face is read at a glance (Today card). */
  featureScale?: number;
}) {
  const t = useTheme();
  const ring = t.sizes.focusRing * 2; // ring + gap
  return (
    <View
      aria-hidden
      style={{
        padding: selected ? t.sizes.focusRing : ring,
        borderRadius: size,
        borderWidth: selected ? t.sizes.focusRing : 0,
        borderColor: onDark ? t.colors.mint : t.colors.green700,
      }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: t.colors[moodColor[mood]],
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <FlowIcon name={faceIcon[mood]} size={Math.round(size * featureScale)} color={t.colors.ink} />
      </View>
    </View>
  );
}
