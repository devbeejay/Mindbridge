import { Stack } from 'expo-router';

import { colors } from '@/theme';

/**
 * Flow 7: free limit and upgrade. Has its own stack so the root layout needs
 * no change (other flows are being built alongside this one).
 */
export default function UpgradeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="index" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="free-limit" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="success" options={{ animation: 'fade', gestureEnabled: false }} />
    </Stack>
  );
}
