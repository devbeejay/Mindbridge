import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand/BrandMark';
import { Text } from '@/components/ui';
import { fonts, lightColors } from '@/theme';

/**
 * Flow 1 pieces that are specific to onboarding. Shared controls (fields,
 * checkboxes, choice cards, rows, notes...) live in @/components/ui.
 */

/** Logo tile plus "MindBridge" in Fraunces Bold, as in the Sign up header. */
export function Wordmark() {
  return (
    <View style={styles.wordmark} accessible accessibilityRole="header" accessibilityLabel="MindBridge">
      <BrandMark size={28} />
      <Text style={styles.wordmarkText}>MindBridge</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  // Brand mark: stays brand green in every theme.
  wordmarkText: { fontFamily: fonts.wordmark, fontSize: 16, lineHeight: 22, color: lightColors.green700 },
});
