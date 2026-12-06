import { View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { moodById } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';

const faceIcon: Record<MoodId, FlowIconName> = {
  great: 'faceGreat',
  good: 'faceGood',
  okay: 'faceOkay',
  low: 'faceLow',
  rough: 'faceRough',
};

/**
 * Round mood face. Figma sizes: 52 on Home, 96 on Saved and Rough day, 72 on
 * Detail saved, 48 on Home after check-in. The face is 58% of the circle.
 */
export function MoodFace({ mood, size = 52, selected = false }: { mood: MoodId; size?: number; selected?: boolean }) {
  return (
    <View
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: moodById[mood].color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: selected ? 3 : 0,
        borderColor: '#0C5941',
      }}>
      <FlowIcon name={faceIcon[mood]} size={Math.round(size * 0.58)} />
    </View>
  );
}
