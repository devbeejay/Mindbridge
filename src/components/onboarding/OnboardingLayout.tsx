import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { Button, IconButton, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { colors, minTapTarget, scaleHeading, space, textStyles } from '@/theme';

type OnboardingLayoutProps = {
  /** Show the round back button (Figma: 44px, light border; 48 here for the tap-target floor). */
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
 * Frame shared by the Flow 1 screens: safe area, optional header row,
 * scrolling body and a bottom area for the main button.
 *
 * Responsive: body and footer share one centred column (fluid on phones,
 * at most 560 of content on tablets and desktops), so the main button lines
 * up with the fields above it and never stretches across a wide screen.
 * Phones pin the footer above the keyboard and bottom edge (Figma handoff
 * note). Tablets and desktops have the height to spare, so the footer follows
 * the content and the whole block is centred vertically; a button pinned to
 * the bottom of a 900-tall window would sit far away from what it acts on.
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
  const pinFooter = useLayout().device === 'mobile';
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.scroll, !pinFooter && styles.scrollCentred]}
          keyboardShouldPersistTaps="handled">
          <ContentColumn grow={pinFooter} style={[styles.body, { gap }]}>
            {hasHeader && (
              <View style={styles.header}>
                {showBack ? <BackButton onPress={onBack} /> : <View style={styles.headerSlot} />}
                {headerCenter}
                {headerRight ?? <View style={styles.headerSlot} />}
              </View>
            )}
            {children}
            {footer && !pinFooter && <View style={styles.inlineFooter}>{footer}</View>}
          </ContentColumn>
        </ScrollView>
        {footer && pinFooter && <ContentColumn style={styles.footer}>{footer}</ContentColumn>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function BackButton({ onPress }: { onPress?: () => void }) {
  return (
    <IconButton
      icon="chevronLeft"
      accessibilityLabel="Go back"
      onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/onboarding/sign-up')))}
    />
  );
}

/** Small pill used for "Skip" on the welcome and user-type screens. */
export function SkipButton({ onPress, label = 'Skip' }: { onPress: () => void; label?: string }) {
  return <Button variant="neutral" size="md" fullWidth={false} label={label} onPress={onPress} />;
}

/** Title and subtitle block used at the top of most Flow 1 screens. */
export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const layout = useLayout();
  const size = scaleHeading(textStyles.title1.fontSize, layout);
  return (
    <View style={styles.title}>
      <Text
        variant="title1"
        color="pine"
        style={{ fontSize: size, lineHeight: Math.round(size * (textStyles.title1.lineHeight / textStyles.title1.fontSize)) }}
        accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="caption" color="inkMuted">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  scrollCentred: { justifyContent: 'center', paddingVertical: space.xl3 },
  inlineFooter: { gap: space.sm, paddingTop: space.xs },
  body: { paddingTop: space.sm, paddingBottom: space.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: minTapTarget },
  headerSlot: { width: minTapTarget, height: minTapTarget },
  title: { gap: space.xs },
  footer: { paddingBottom: space.xs, paddingTop: space.xs, gap: space.sm },
});
