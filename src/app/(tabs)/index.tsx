import { Link } from 'expo-router';

import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';
import { Button, Text } from '@/components/ui';

export default function TodayScreen() {
  return (
    <Screen title="Today">
      <Text color="textMuted">How are you feeling right now?</Text>
      <PlannedFlows
        items={[
          'Daily mood check-in, optional detail and rough-day follow-up (Flow 2)',
          'Offline home and "Saved on this device, syncs later" (Flow 6)',
          'Suggestions for an exercise or journal prompt',
        ]}
      />
      <Link href="/onboarding" asChild>
        <Button variant="secondary" label="Preview onboarding" />
      </Link>
    </Screen>
  );
}
