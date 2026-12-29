import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ContentColumn } from '@/components/layout';
import { useTheme } from '@/theme';

/** Tall enough to cover the iOS overscroll bounce above the hero. */
const BLEED = 600;

/**
 * Phones: the greeting and the check-in share one dark field that runs to the
 * edges of the screen, so checking in is clearly the main thing here.
 * Tablets and desktops keep the check-in as a card beside or above the rest.
 */
export function TodayHero({ focused, children }: { focused: boolean; children: ReactNode }) {
  const t = useTheme();
  return (
    <View
      style={{
        backgroundColor: t.colors.pine800,
        borderBottomLeftRadius: t.radii.xl,
        borderBottomRightRadius: t.radii.xl,
        paddingTop: t.spacing[2],
        paddingBottom: t.spacing[5],
      }}>
      {/* Light clock and battery over the dark field, only while Today is on screen. */}
      {focused ? <StatusBar style="light" /> : null}
      <View pointerEvents="none" style={[styles.bleed, { backgroundColor: t.colors.pine800 }]} />
      <ContentColumn size="wide" style={{ gap: t.spacing[5] }}>
        {children}
      </ContentColumn>
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: { position: 'absolute', left: 0, right: 0, top: -BLEED, height: BLEED },
});
