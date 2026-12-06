import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icons/Icon';
import { Text } from '@/components/ui/Text';
import { colors, fontFamily, minTapTarget, radius, space, typeScale } from '@/theme';

export type BottomNavItem = {
  key: string;
  label: string;
  icon: IconName;
};

/** The five tabs from Figma "Bottom nav" (node 377:1009), in design order. */
export const bottomNavItems: BottomNavItem[] = [
  { key: 'index', label: 'Today', icon: 'home' },
  { key: 'insights', label: 'Insights', icon: 'chart' },
  { key: 'breathe', label: 'Breathe', icon: 'wind' },
  { key: 'journal', label: 'Journal', icon: 'book' },
  { key: 'profile', label: 'Profile', icon: 'user' },
];

type BottomNavProps = {
  items?: BottomNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
};

/**
 * Presentational bottom nav. Wired to Expo Router in app/(tabs)/_layout.tsx
 * through the Tabs `tabBar` prop.
 */
export function BottomNav({ items = bottomNavItems, activeKey, onSelect }: BottomNavProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.xs) + space.xs }]}>
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item.key)}
            style={styles.tab}>
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Icon name={item.icon} color={active ? colors.textNavActive : colors.textMuted} />
            </View>
            <Text
              numberOfLines={1}
              style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    paddingHorizontal: space.xs2,
  },
  tab: {
    flex: 1,
    minHeight: minTapTarget,
    alignItems: 'center',
    gap: space.xs2,
  },
  iconWrap: {
    width: 56,
    height: 32,
    borderRadius: radius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primaryTint,
  },
  label: {
    // Figma uses 12px labels; raised to the 16sp floor from PRD v1.2.
    ...typeScale.label3,
    textAlign: 'center',
  },
  labelActive: {
    fontFamily: fontFamily.semiBold,
    color: colors.textNavActive,
  },
  labelInactive: {
    fontFamily: fontFamily.medium,
    color: colors.textMuted,
  },
});
