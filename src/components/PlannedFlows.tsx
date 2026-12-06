import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { colors, radius, space } from '@/theme';

/** Placeholder list of the Phase 1 flows a tab will host. Remove as screens land. */
export function PlannedFlows({ items }: { items: string[] }) {
  return (
    <View style={styles.card}>
      <Text weight="semiBold">Coming in Phase 1</Text>
      {items.map((item) => (
        <Text key={item} color="textMuted">
          {'•'} {item}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.backgroundAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius['2xl'],
    padding: space.base,
    gap: space.xs,
  },
});
