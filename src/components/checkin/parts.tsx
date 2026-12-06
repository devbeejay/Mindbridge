import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { Note, Tag, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { colors, fontFamily, scaleHeading, space } from '@/theme';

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
  return <Tag icon="flame" label={`${days}-day streak`} />;
}

/** Streak line for a day count. Exported for tests. */
export function streakLine(days: number) {
  if (days >= 3) return `${days}-day streak. Nice rhythm.`;
  if (days === 2) return '2-day streak. Keep it gentle.';
  return '1-day streak. A good start.';
}

/** Wide green banner on Home after check-in: "5-day streak. Nice rhythm." */
export function StreakBanner({ days }: { days: number }) {
  return (
    <Note icon="flame" tone="success">
      {streakLine(days)}
    </Note>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  body: { paddingBottom: space.lg },
});
