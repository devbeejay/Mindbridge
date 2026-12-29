import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * Public web test build only (EXPO_PUBLIC_TEST_VERSION=1, set on Vercel).
 * One line above every screen so nobody mistakes the test site for the real
 * service: sign-in and payments are mocks, and a browser has no encryption.
 */
export const showTestVersionBanner = process.env.EXPO_PUBLIC_TEST_VERSION === '1';

export function TestVersionBanner() {
  const t = useTheme();
  if (!showTestVersionBanner) return null;
  return (
    <View
      accessibilityRole="summary"
      style={[styles.bar, { backgroundColor: t.colors.ink, paddingHorizontal: t.spacing[4], paddingVertical: t.spacing[2] }]}>
      <Text variant="caption" color="onPrimary" style={styles.text}>
        Test version. Sign-in and payments aren&apos;t real, and entries are saved only in this browser.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { width: '100%' },
  text: { textAlign: 'center' },
});
