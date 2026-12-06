import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icons/Icon';
import { spaceActivates } from '@/components/ui/keyboard';
import { Text } from '@/components/ui/Text';
import { colors, fontFamily, minTapTarget, radius, space, typeScale } from '@/theme';

import { useRovingTabs } from './useRovingTabs';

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

export type NavProps = {
  items?: BottomNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
};

/** The bar caps its own text scaling at 200% so its height stays predictable (design system, Grid and layout). */
export const NAV_MAX_FONT_SCALE = 2;
const BAR_PADDING_X = space.xs2;
/**
 * A label "fits" only if it leaves at least 2 on each side inside its tab, so
 * neighbouring labels never touch. At 320 wide "Breathe" fits the 62.4 tab
 * with 1.5 to spare, which reads as one run-on word ("InsightsBreathe"), so
 * 320 phones get the active-label-only bar; 360 and up show all five labels.
 */
const LABEL_SLACK = 4;

/**
 * Phone tab bar (under 768 wide). Wired to Expo Router in app/(tabs)/_layout.tsx
 * through the Tabs `tabBar` prop; tablets and desktops get SideNav instead.
 *
 * 320 rule (Roseline, 6 Dec 2026, docs/design-system.md): labels stay at 16sp.
 * The labels are measured at the current text size, and if any of them would
 * not fit its tab, only the active tab shows its label. Labels are never cut
 * with an ellipsis or wrapped. Every tab keeps its name for screen readers.
 */
export function BottomNav({ items = bottomNavItems, activeKey, onSelect }: NavProps) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});
  const { setRef, onKeyDown, tabIndexFor } = useRovingTabs(
    items.map((i) => i.key),
    activeKey,
  );

  const tabWidth = barWidth > 0 ? (barWidth - BAR_PADDING_X * 2) / items.length : 0;
  const measured = items.every((i) => labelWidths[i.key] != null);
  const allFit = measured && tabWidth > 0 && items.every((i) => labelWidths[i.key] + LABEL_SLACK <= tabWidth);

  return (
    <View
      accessibilityRole="tablist"
      onKeyDown={onKeyDown}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.xs) + space.xs }]}>
      {/* Hidden copies of the labels, in the active (wider) weight, used only to measure. */}
      <View style={styles.measure} aria-hidden pointerEvents="none" importantForAccessibility="no-hide-descendants">
        {items.map((item) => (
          <Text
            key={item.key}
            numberOfLines={1}
            maxFontSizeMultiplier={NAV_MAX_FONT_SCALE}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              setLabelWidths((prev) => (prev[item.key] === w ? prev : { ...prev, [item.key]: w }));
            }}
            style={[styles.label, styles.labelActive, styles.measureText]}>
            {item.label}
          </Text>
        ))}
      </View>

      {items.map((item) => {
        const active = item.key === activeKey;
        const showLabel = active || allFit;
        return (
          <Pressable
            key={item.key}
            ref={setRef(item.key)}
            tabIndex={tabIndexFor(item.key)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            aria-selected={active}
            onPress={() => onSelect(item.key)}
            {...spaceActivates(() => onSelect(item.key))}
            style={styles.tab}>
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Icon name={item.icon} color={active ? colors.textNavActive : colors.textMuted} />
            </View>
            {showLabel && (
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={NAV_MAX_FONT_SCALE}
                style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
                {item.label}
              </Text>
            )}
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
    paddingHorizontal: BAR_PADDING_X,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: minTapTarget,
    alignItems: 'center',
    gap: space.xs2,
    borderRadius: radius.xl,
  },
  iconWrap: {
    width: 56,
    maxWidth: '100%',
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
  measure: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 0,
    overflow: 'hidden',
    opacity: 0,
    alignItems: 'flex-start',
  },
  measureText: { alignSelf: 'flex-start' },
});
