import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Flow 8: account, privacy and deletion. */
export default function AccountLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}>
      {/* After deletion or sign-out there is nothing to go back to. */}
      <Stack.Screen name="deleted" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="signed-out" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="restore" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
