import { router } from 'expo-router';

import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/ui';

/** Entry point for Flow 1. Not gated yet: the app opens on Today until auth exists. */
export default function OnboardingScreen() {
  return (
    <Screen title="Welcome to MindBridge" showGetHelp>
      <PlannedFlows
        items={[
          'Welcome, sign up and sign in (phone code first, email second)',
          'NDPA consent',
          'Age check and guardian consent for under-18s',
          'User type and goals',
        ]}
      />
      <Button label="Continue" onPress={() => router.replace('/')} />
    </Screen>
  );
}
