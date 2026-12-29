import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand/BrandMark';
import { Text } from '@/components/ui';
import { colors, space } from '@/theme';

const SPLASH_MS = 1500;

/** Figma: Flow 1 / Splash (107:47122). Moves on to the welcome carousel by itself. */
export default function SplashScreen() {
  useEffect(() => {
    const t = setTimeout(() => router.replace('/onboarding/welcome'), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <Pressable
      style={styles.screen}
      onPress={() => router.replace('/onboarding/welcome')}
      accessibilityRole="button"
      accessibilityLabel="MindBridge. A calmer mind, always within reach. Tap to continue.">
      <StatusBar style="light" />
      <View style={styles.center}>
        {/* Same mark and width as the native splash in app.json, so the hand-over does not jump. */}
        <BrandMark size={96} variant="bare" />
        <View style={styles.copy}>
          <Text style={styles.wordmark}>MindBridge</Text>
          {/* Figma: label-2 (14px); raised to the 16sp floor. */}
          <Text variant="label2" style={styles.tagline}>
            A calmer mind, always within reach.
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', gap: space.base, paddingHorizontal: space.lg },
  copy: { alignItems: 'center' },
  wordmark: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 26,
    lineHeight: 36.4,
    letterSpacing: 0.2158,
    color: colors.textOnPrimary,
    textAlign: 'center',
  },
  tagline: { color: colors.textOnPrimary, textAlign: 'center' },
});
