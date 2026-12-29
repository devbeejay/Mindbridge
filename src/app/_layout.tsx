import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { TestVersionBanner } from '@/components/layout/TestVersionBanner';
import { WebGlobalStyles } from '@/components/layout/WebGlobalStyles';
import { CheckInProvider } from '@/features/checkin/CheckInContext';
import { JournalProvider } from '@/features/journal/JournalContext';
import { OnboardingProvider } from '@/features/onboarding/OnboardingContext';
import { ReminderSync } from '@/features/reminders/ReminderSync';
import { SyncBridge } from '@/features/sync/SyncBridge';
import { SyncProvider } from '@/features/sync/SyncContext';
import { deviceStore, encryptExistingDeviceData } from '@/services/storage/keyValueStore';
import { colors, ThemeProvider } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Fraunces_700Bold, // wordmark only
  });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Data saved by versions before on-phone encryption is sealed once here
  // (reads also seal it as they go, so nothing waits on this).
  useEffect(() => {
    encryptExistingDeviceData().catch((error) => console.warn('Could not encrypt saved data yet', error));
  }, []);

  if (!ready) return null;

  return (
    <ThemeProvider store={deviceStore}>
      <SyncProvider>
      <OnboardingProvider>
        <CheckInProvider>
          <JournalProvider>
          <SyncBridge />
          <ReminderSync />
          <WebGlobalStyles />
          <StatusBar style="dark" />
          <View style={styles.root}>
          <TestVersionBanner />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="need-help" options={{ presentation: 'modal' }} />
            <Stack.Screen name="check-in/saved" />
            <Stack.Screen name="check-in/rough-day" />
            <Stack.Screen name="check-in/detail" />
            <Stack.Screen
              name="check-in/detail-saved"
              options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
            />
            <Stack.Screen name="check-in/reminders" />
            <Stack.Screen name="journal/entry" />
            <Stack.Screen name="journal/check-in" />
            <Stack.Screen name="journal/reflection" />
            <Stack.Screen name="account" />
            <Stack.Screen name="gallery" />
          </Stack>
          </View>
          </JournalProvider>
        </CheckInProvider>
      </OnboardingProvider>
      </SyncProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
