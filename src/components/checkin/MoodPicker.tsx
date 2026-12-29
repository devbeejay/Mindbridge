import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Text, Touchable } from '@/components/ui';
import { moods } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';
import { useTheme, type SpacingKey } from '@/theme';

import { MoodFace } from './MoodFace';

export type MoodPickerProps = {
  selected: MoodId | null;
  onSelect: (mood: MoodId) => void;
  /** 320-wide screens: smaller faces so all five fit. */
  compact?: boolean;
  /** Override the face size, e.g. larger on tablets and desktops. */
  faceSize?: number;
  /** Line above the faces. */
  hint?: string;
  disabled?: boolean;
  /** Drop the card frame when the picker sits inside another card (Home). */
  bare?: boolean;
  /** Light text for a dark (highlight) card. */
  onDark?: boolean;
  /** Passed to MoodFace: larger eyes and mouth (Today). */
  featureScale?: number;
};

/**
 * "Mood check-in" card (Figma 375:867): five faces, one tap saves. Faces are
 * 52 on phones, 44 under 340 wide; tablets and desktops pass a larger size.
 * Each face is a flexible cell, so the five share the width and never push the
 * card wider than the screen. Announced as a radio group: "Okay, selected".
 */
export function MoodPicker({
  selected,
  onSelect,
  compact = false,
  faceSize,
  hint = 'Tap one to save. Takes 2 seconds.',
  disabled = false,
  bare = false,
  onDark = false,
  featureScale,
}: MoodPickerProps) {
  const t = useTheme();
  const Frame = bare ? BareFrame : Card;
  return (
    <Frame padding={compact ? 3 : 4} gap={3}>
      <Text variant="caption" color={onDark ? 'onDarkMuted' : 'inkMuted'}>
        {hint}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="How are you feeling right now?">
        {moods.map((m) => {
          const isSelected = selected === m.id;
          return (
            <Touchable
              key={m.id}
              accessibilityRole="radio"
              accessibilityLabel={m.label}
              state={{ checked: isSelected, selected: isSelected, disabled }}
              onPress={() => onSelect(m.id)}
              radius={t.radii.md}
              onDark={onDark}
              style={[
                styles.mood,
                {
                  minWidth: t.sizes.tapMin,
                  gap: t.spacing[1],
                  borderRadius: t.radii.md,
                  paddingVertical: t.spacing[1],
                },
              ]}>
              <MoodFace mood={m.id} size={faceSize ?? (compact ? 44 : 52)} selected={isSelected} onDark={onDark} featureScale={featureScale} />
              <Text
                variant={isSelected ? 'labelStrong' : 'label'}
                color={onDark ? 'onPrimary' : undefined}
                numberOfLines={1}
                style={styles.label}>
                {m.label}
              </Text>
            </Touchable>
          );
        })}
      </View>
    </Frame>
  );
}

function BareFrame({ children, gap = 3 }: { children: ReactNode; padding?: SpacingKey; gap?: SpacingKey }) {
  const t = useTheme();
  return <View style={{ gap: t.spacing[gap] }}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { flex: 1, alignItems: 'center' },
  label: { textAlign: 'center' },
});
