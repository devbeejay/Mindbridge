import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/Icon';
import { spaceActivates } from '@/components/ui/keyboard';
import { Text } from '@/components/ui/Text';
import { colors, fontFamily, minTapTarget, radius, sideNavWidth, space, typeScale } from '@/theme';

import { bottomNavItems, NAV_MAX_FONT_SCALE, type NavProps } from './BottomNav';
import { useRovingTabs } from './useRovingTabs';

type SideNavProps = NavProps & {
  /** rail: tablets (768 to 1023), icon over label. sidebar: desktop (1024 and up), icon beside label. */
  variant: 'rail' | 'sidebar';
};

/**
 * The five main tabs as a side nav for tablets and desktops. Same items, order,
 * icons, colours and keyboard behaviour as the phone tab bar, so people who
 * switch devices find things in the same place.
 *
 * Why a side nav: a bottom bar stretched across 768 to 1440 puts five small
 * targets far apart and far from the content, and it eats vertical space on
 * landscape tablets and laptops. A left rail is where tablet and desktop users
 * expect the main sections.
 */
export function SideNav({ variant, items = bottomNavItems, activeKey, onSelect }: SideNavProps) {
  const insets = useSafeAreaInsets();
  const rail = variant === 'rail';
  const { setRef, onKeyDown, tabIndexFor } = useRovingTabs(
    items.map((i) => i.key),
    activeKey,
  );
  // Rail: same "active label only" fallback as the phone bar for very large text.
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});
  const railInner = sideNavWidth.rail - space.xs * 2;
  const railLabelsFit = items.every((i) => (labelWidths[i.key] ?? 0) + 2 <= railInner);

  return (
    <View
      style={[
        styles.nav,
        { width: rail ? sideNavWidth.rail : sideNavWidth.sidebar, paddingTop: insets.top + space.base, paddingLeft: insets.left },
      ]}>
      <ScrollView contentContainerStyle={[styles.scroll, rail ? styles.scrollRail : styles.scrollSidebar]}>
        <View style={[styles.brand, rail && styles.brandRail]} accessible accessibilityLabel="MindBridge">
          <View style={styles.markWrap}>
            <Image source={require('../../../assets/images/onboarding/splash-mark.png')} style={styles.mark} contentFit="contain" />
          </View>
          {!rail && <Text style={styles.wordmark}>MindBridge</Text>}
        </View>

        <View accessibilityRole="tablist" aria-orientation="vertical" onKeyDown={onKeyDown} style={styles.list}>
          {rail && (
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
                  style={[styles.label, styles.labelActive, { alignSelf: 'flex-start' }]}>
                  {item.label}
                </Text>
              ))}
            </View>
          )}
          {items.map((item) => {
            const active = item.key === activeKey;
            const showLabel = !rail || active || railLabelsFit;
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
                style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => [
                  rail ? styles.railItem : styles.sidebarItem,
                  !rail && active && styles.sidebarItemActive,
                  !active && (hovered || pressed) && styles.itemHover,
                ]}>
                <View style={[styles.iconWrap, rail && active && styles.iconWrapActive]}>
                  <Icon name={item.icon} color={active ? colors.textNavActive : colors.textMuted} />
                </View>
                {showLabel && (
                  <Text
                    numberOfLines={rail ? 1 : undefined}
                    maxFontSizeMultiplier={NAV_MAX_FONT_SCALE}
                    style={[styles.label, !rail && styles.sidebarLabel, active ? styles.labelActive : styles.labelInactive]}>
                    {item.label}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    height: '100%',
    backgroundColor: colors.background,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  scroll: { paddingBottom: space.lg, gap: space.lg },
  scrollRail: { alignItems: 'stretch', paddingHorizontal: space.xs },
  scrollSidebar: { paddingHorizontal: space.base },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs, minHeight: minTapTarget },
  brandRail: { justifyContent: 'center', paddingHorizontal: 0 },
  markWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: { width: 28, height: 28 },
  wordmark: { fontFamily: 'Fraunces_700Bold', fontSize: 22, lineHeight: 28, color: colors.heading },
  list: { gap: space.xs },
  railItem: {
    alignItems: 'center',
    gap: space.xs2,
    minHeight: 64,
    paddingVertical: space.xs2,
    borderRadius: radius.xl,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: minTapTarget,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.full,
  },
  sidebarItemActive: { backgroundColor: colors.primaryTint },
  itemHover: { backgroundColor: colors.primarySoft },
  iconWrap: {
    width: 56,
    height: 32,
    borderRadius: radius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: colors.primaryTint },
  label: { ...typeScale.label1, textAlign: 'center' },
  sidebarLabel: { textAlign: 'left', flexShrink: 1 },
  labelActive: { fontFamily: fontFamily.semiBold, color: colors.textNavActive },
  labelInactive: { fontFamily: fontFamily.medium, color: colors.textMuted },
  measure: { position: 'absolute', left: 0, top: 0, height: 0, overflow: 'hidden', opacity: 0, alignItems: 'flex-start' },
});
