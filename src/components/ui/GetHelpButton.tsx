import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { colors, fontFamily, minTapTarget, radius, space, typeScale } from '@/theme';

import { Text } from './Text';

/**
 * "Get help" pill from Figma (node 465:1507). Per the handoff notes it must be
 * visible on every main screen and work offline, so it only opens a local route.
 */
export function GetHelpButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Get help"
      accessibilityHint="Opens crisis support and helplines"
      onPress={() => router.push('/need-help')}
      hitSlop={4}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.85 }]}>
      <Icon name="heart" color={colors.helpIcon} />
      <Text style={styles.label}>Get help</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: minTapTarget,
    paddingHorizontal: space.base,
    borderRadius: radius.full,
    backgroundColor: colors.helpBackground,
    borderColor: colors.helpBorder,
    borderWidth: 1.5,
  },
  label: {
    // Figma uses 14px here; raised to the 16sp floor from PRD v1.2.
    ...typeScale.label2,
    fontFamily: fontFamily.semiBold,
    color: colors.helpText,
  },
});
