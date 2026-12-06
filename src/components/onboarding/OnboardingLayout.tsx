import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { Text } from '@/components/ui';
import { colors, fontFamily, minTapTarget, radius, space, typeScale } from '@/theme';

type OnboardingLayoutProps = {
  /** Show the round back button (Figma: 44px, light border). */
  showBack?: boolean;
  onBack?: () => void;
  /** Content shown at the right of the header row, e.g. Skip. */
  headerRight?: ReactNode;
  headerCenter?: ReactNode;
  /** Gap between blocks. Figma uses 20 to 28 depending on the screen. */
  gap?: number;
  /** Pinned to the bottom of the screen, below the scrolling content. */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Frame shared by the Flow 1 screens: safe area, 20px side padding, optional
 * header row, scrolling body and a bottom area for the main button.
 */
export function OnboardingLayout({
  showBack = true,
  onBack,
  headerRight,
  headerCenter,
  gap = space.md,
  footer,
  children,
}: OnboardingLayoutProps) {
  const hasHeader = showBack || headerRight || headerCenter;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.body, { gap }]}
          keyboardShouldPersistTaps="handled">
          {hasHeader && (
            <View style={styles.header}>
              {showBack ? <BackButton onPress={onBack} /> : <View style={styles.headerSlot} />}
              {headerCenter}
              {headerRight ?? <View style={styles.headerSlot} />}
            </View>
          )}
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function BackButton({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={4}
      onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/onboarding/sign-up')))}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}>
      <FlowIcon name="chevronLeft" />
    </Pressable>
  );
}

/** Small pill used for "Skip" on the welcome and user-type screens. */
export function SkipButton({ onPress, label = 'Skip' }: { onPress: () => void; label?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.skip, pressed && { opacity: 0.7 }]}>
      {/* Figma uses label-3 (12px) here; raised to the 16sp floor. */}
      <Text variant="label3" weight="medium" color="textMuted">
        {label}
      </Text>
    </Pressable>
  );
}

/** Title and subtitle block used at the top of most Flow 1 screens. */
export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.title}>
      <Text variant="h5" weight="bold" style={{ color: colors.heading }} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="label2" color="textMuted">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: space.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: minTapTarget },
  headerSlot: { width: minTapTarget, height: minTapTarget },
  back: {
    width: minTapTarget,
    height: minTapTarget,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skip: {
    minHeight: minTapTarget,
    minWidth: minTapTarget,
    paddingHorizontal: space.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { gap: space.xs },
  footer: { paddingHorizontal: space.md, paddingBottom: space.xs, paddingTop: space.xs, gap: space.sm },
});

// Exported for screens that need the same text style outside <Text variant>.
export const linkTextStyle = {
  ...typeScale.label2,
  fontFamily: fontFamily.semiBold,
  color: colors.primary,
};
