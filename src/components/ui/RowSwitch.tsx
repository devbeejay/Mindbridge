import { Platform, StyleSheet, Switch, View } from 'react-native';

import { colors, radius } from '@/theme';

/**
 * The switch drawn inside a row whose whole area is the control (the row has
 * role "switch" and handles the press). This part is only the picture.
 *
 * On the web, React Native's Switch renders a focusable <input> that can't be
 * taken out of the Tab order, which gave keyboard users two stops per row. So
 * the web draws the same track and thumb with plain views instead.
 */
export function RowSwitch({ value, onValueChange }: { value: boolean; onValueChange: (v: boolean) => void }) {
  if (Platform.OS === 'web') {
    return (
      <View aria-hidden style={[styles.track, { backgroundColor: value ? colors.primary : colors.border }]}>
        <View style={[styles.thumb, value ? styles.thumbOn : styles.thumbOff]} />
      </View>
    );
  }
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ true: colors.primary, false: colors.border }}
      thumbColor={colors.background}
      ios_backgroundColor={colors.border}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

const styles = StyleSheet.create({
  track: { width: 44, height: 24, borderRadius: radius.full, justifyContent: 'center', paddingHorizontal: 2 },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
});
