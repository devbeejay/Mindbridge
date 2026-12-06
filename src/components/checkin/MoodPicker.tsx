import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { moods } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';
import { colors, minTapTarget, radius, space } from '@/theme';

import { MoodFace } from './MoodFace';

/**
 * "Mood check-in" card from Figma (375:867): five faces, one tap saves.
 * Faces are 52px at 390 and 360 wide, and 44px at 320 (Responsive check).
 */
export function MoodPicker({
  selected,
  onSelect,
  compact = false,
}: {
  selected: MoodId | null;
  onSelect: (mood: MoodId) => void;
  /** 320-wide screens: smaller faces so all five fit. */
  compact?: boolean;
}) {
  return (
    <View style={styles.card}>
      {/* Figma: 14px; raised to the 16sp floor. */}
      <Text variant="body3" color="textMuted">
        Tap one to save. Takes 2 seconds.
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="How are you feeling right now?">
        {moods.map((m) => {
          const isSelected = selected === m.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityLabel={m.label}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(m.id)}
              style={({ pressed }) => [styles.mood, pressed && { opacity: 0.75 }]}>
              <MoodFace mood={m.id} size={compact ? 44 : 52} selected={isSelected} />
              {/* Figma: 12px; raised to the 16sp floor. */}
              <Text
                variant="label3"
                weight={isSelected ? 'bold' : 'medium'}
                numberOfLines={1}
                style={styles.label}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: space.base,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { alignItems: 'center', gap: 6, minWidth: minTapTarget, borderRadius: radius.xl },
  label: { textAlign: 'center' },
});
