import { router } from 'expo-router';

import { PlannedFlows } from '@/components/PlannedFlows';
import { Screen } from '@/components/Screen';
import { SyncIcon, syncSummary } from '@/components/sync';
import { Card, ListRow, SwitchRow } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { reminderSummary } from '@/features/reminders/useReminderSettings';
import { useSync } from '@/features/sync/SyncContext';
import { useTheme, useThemePreference } from '@/theme';

export default function ProfileScreen() {
  const { mode, setPreference } = useThemePreference();
  const t = useTheme();
  const { reminderPrefs } = useCheckIns();
  const sync = useSync();
  return (
    <Screen title="Profile">
      {/* PRD v1.2 high contrast mode. Follows the phone's setting until changed here. */}
      <Card padding={0}>
        <SwitchRow
          title="High contrast"
          description="Stronger text and edges"
          value={mode === 'highContrast'}
          onValueChange={(on) => setPreference(on ? 'highContrast' : 'light')}
        />
      </Card>
      {/* Flow 6 settings */}
      <ListRow
          icon={<SyncIcon name="bell" color={t.colors.green700} />}
          title="Notifications"
          subtitle={reminderSummary(reminderPrefs)}
          onPress={() => router.push('/settings/reminders')}
        />
      <ListRow
          icon={<SyncIcon name="sync" color={t.colors.green700} size={18} />}
          title="Data and sync"
          subtitle={syncSummary(sync)}
          onPress={() => router.push('/settings/data-sync')}
        />
      <PlannedFlows
        items={[
          'Account, data export, deletion with 14-day recovery, sign out (Flow 8)',
          'Trusted contact and offline safety plan (crisis support)',
          'Free limit and upgrade (Flow 7, waiting on price and billing decisions)',
        ]}
      />
    </Screen>
  );
}
