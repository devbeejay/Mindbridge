import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';

export default function ProfileScreen() {
  return (
    <Screen title="Profile">
      <PlannedFlows
        items={[
          'Account, data export, deletion with 14-day recovery, sign out (Flow 8)',
          'Trusted contact and offline safety plan (crisis support)',
          'Reminders with quiet hours, data and sync settings (Flow 6)',
          'Free limit and upgrade (Flow 7, waiting on price and billing decisions)',
        ]}
      />
    </Screen>
  );
}
