import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { moods } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';
import { colors, minTapTarget, radius, space } from '@/theme';

import { MoodFace } from './MoodFace';

/**
 * "Mood check-in" card from Figma (375:867): five faces, one tap saves.
 * Faces are 52px at 390 and 360 wide, and 44px at 320 (Responsive check).
 * Tablets and desktops pass a larger faceSize. Each face is a flexible cell, so
 * the five always share the card width and never push it wider than the screen.
 */
export function MoodPicker({
  selected,
  onSelect,
  compact = false,
  faceSize,
}: {
  selected: MoodId | null;
  onSelect: (mood: MoodId) => void;
  /** 320-wide screens: smaller faces so all five fit. */
  compact?: boolean;
  /** Override the face size, e.g. larger on tablets and desktops. */
  faceSize?: number;
}) {
  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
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
              aria-pressed={isSelected}
              onPress={() => onSelect(m.id)}
              style={({ pressed }) => [styles.mood, pressed && { opacity: 0.75 }]}>
              <MoodFace mood={m.id} size={faceSize ?? (compact ? 44 : 52)} selected={isSelected} />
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
  cardCompact: { paddingHorizontal: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { flex: 1, minWidth: minTapTarget, alignItems: 'center', gap: 6, borderRadius: radius.xl, paddingVertical: space.xs2 },
  label: { textAlign: 'center' },
});
