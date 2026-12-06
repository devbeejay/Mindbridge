import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { ContentColumn } from '@/components/layout';
import { spaceActivates, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { colors, fontFamily, minTapTarget, radius, scaleHeading, space } from '@/theme';

/**
 * Frame for the full-screen check-in steps: safe area, scrolling body, and one
 * centred reading column (fluid on phones, at most 560 of content on bigger screens).
 */
export function CheckInLayout({ children, top = 56, gap = 14 }: { children: ReactNode; top?: number; gap?: number }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ContentColumn grow style={[styles.body, { paddingTop: top, gap }]}>
          {children}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Big centred title used on Saved, Rough day and Detail saved (Figma: 26 bold). */
export const heroTitleStyle = {
  fontFamily: fontFamily.bold,
  fontSize: 26,
  lineHeight: 34,
  color: colors.text,
  textAlign: 'center' as const,
};

/** The big centred title, a little larger on tablets and desktops. */
export function HeroTitle({ children }: { children: ReactNode }) {
  const layout = useLayout();
  const size = scaleHeading(heroTitleStyle.fontSize, layout);
  return <Text style={[heroTitleStyle, { fontSize: size, lineHeight: Math.round(size * 1.3) }]}>{children}</Text>;
}

/** Green pill with a flame: "5-day streak". */
export function StreakPill({ days }: { days: number }) {
  return (
    <View style={styles.streakPill} accessible accessibilityLabel={`${days}-day streak`}>
      <FlowIcon name="flame" />
      <Text variant="label2" weight="semiBold" color="primary">
        {days}-day streak
      </Text>
    </View>
  );
}

/** Wide green banner on Home after check-in: "5-day streak. Nice rhythm." */
export function StreakBanner({ days }: { days: number }) {
  const line = days >= 3 ? `${days}-day streak. Nice rhythm.` : days === 2 ? '2-day streak. Keep it gentle.' : '1-day streak. A good start.';
  return (
    <View style={styles.streakBanner} accessible accessibilityLabel={line}>
      <FlowIcon name="flame" size={20} />
      <Text weight="semiBold" color="primary" style={styles.flex1}>
        {line}
      </Text>
    </View>
  );
}

/** Option chip on Add detail (Figma: 44 high, full pill, dark green when on). */
export function Chip({
  label,
  selected,
  onPress,
  role = 'radio',
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
}) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === 'radio' ? { selected, checked: selected } : { checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      {...spaceActivates(onPress)}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipOn : styles.chipOff,
        pressed && !selected && { backgroundColor: colors.primarySoft },
      ]}>
      {/* Figma: 15px; raised to the 16sp floor. */}
      {/* Wraps rather than clipping if a label is too long for its chip (large text, translations). */}
      <Text weight="medium" style={{ color: selected ? colors.textOnPrimary : colors.text, textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <View style={styles.chipRow} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {children}
    </View>
  );
}

/** Summary tag on Detail saved. */
export function Tag({ label, tone = 'brand' }: { label: string; tone?: 'brand' | 'warning' }) {
  return (
    <View style={[styles.tag, { backgroundColor: tone === 'warning' ? colors.helpBackground : colors.primarySoft }]}>
      {/* Figma: 13px; raised to the 16sp floor. */}
      <Text weight="medium" style={{ color: tone === 'warning' ? colors.tagWarningText : colors.primary }}>
        {label}
      </Text>
    </View>
  );
}

/** Underlined text link, e.g. "Wrong mood? Change it". */
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
      <Text variant="label2" weight="semiBold" color="primary" style={styles.underline}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Round back button with the Flow 2 chevron (Figma: 44px, light border). */
export function RoundBack({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}>
      <FlowIcon name="back" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  body: { paddingBottom: space.lg },
  flex1: { flex: 1 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius['2xl'],
    backgroundColor: colors.primarySoft,
  },
  // Chips share the row equally and wrap to a new line once each would fall under 88 wide.
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  chip: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 88,
    minHeight: minTapTarget,
    paddingHorizontal: space.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary },
  chipOff: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  tag: { minHeight: 32, paddingHorizontal: space.sm, borderRadius: radius.full, justifyContent: 'center' },
  link: { minHeight: minTapTarget, paddingHorizontal: space.xs, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
  back: {
    width: minTapTarget,
    height: minTapTarget,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
