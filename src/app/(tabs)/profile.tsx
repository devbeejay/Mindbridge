import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';
import { MindBridgePlusRow } from '@/components/subscription/MindBridgePlusRow';
import { Card, SwitchRow } from '@/components/ui';
import { useThemePreference } from '@/theme';

export default function ProfileScreen() {
  const { mode, setPreference } = useThemePreference();
  return (
    <Screen title="Profile">
      <MindBridgePlusRow />
      {/* PRD v1.2 high contrast mode. Follows the phone's setting until changed here. */}
      <Card padding={0}>
        <SwitchRow
          title="High contrast"
          description="Stronger text and edges"
          value={mode === 'highContrast'}
          onValueChange={(on) => setPreference(on ? 'highContrast' : 'light')}
        />
      </Card>
      <PlannedFlows
        items={[
          'Account, data export, deletion with 14-day recovery, sign out (Flow 8)',
          'Trusted contact and offline safety plan (crisis support)',
          'Reminders with quiet hours, data and sync settings (Flow 6)',
        ]}
      />
    </Screen>
  );
}
