import { StyleSheet, View } from 'react-native';

import { SettingsLayout, SyncIcon } from '@/components/sync';
import { Card, Chip, Note, SelectGroup, SwitchRow, Text } from '@/components/ui';
import { formatClock } from '@/features/checkin/dates';
import { useReminderSettings } from '@/features/reminders/useReminderSettings';
import type { QuietHours } from '@/services/checkins';
import { useTheme } from '@/theme';

const STARTS = ['21:00', '22:00', '23:00', '00:00'];
const ENDS = ['06:00', '07:00', '08:00', '09:00'];

/**
 * Quiet hours. Figma Flow 6 shows only the row on Reminder settings (349:950);
 * this screen behind its chevron follows the same settings layout.
 */
export default function QuietHoursScreen() {
  const t = useTheme();
  const { prefs, update } = useReminderSettings();
  const q = prefs.quietHours;
  const set = (patch: Partial<QuietHours>) => update({ quietHours: { ...q, ...patch } });

  const group = (label: string, options: string[], value: string, key: 'start' | 'end') => (
    <View style={{ gap: t.spacing[2] }}>
      <Text variant="labelStrong" accessibilityRole="header">
        {label}
      </Text>
      <SelectGroup label={label} layout="wrap" gap={2}>
        {options.map((time) => (
          <Chip key={time} fill={false} label={formatClock(time)} selected={value === time} disabled={!q.enabled} onPress={() => set({ [key]: time })} />
        ))}
      </SelectGroup>
    </View>
  );

  return (
    <SettingsLayout title="Quiet hours" backTo="/settings/reminders">
      <View style={[styles.hero, { backgroundColor: t.colors.greenSoft, borderRadius: t.radii.full }]} aria-hidden>
        <SyncIcon name="moon" color={t.colors.green700} size={32} />
      </View>
      <Text variant="body" color="inkMuted" style={styles.center}>
        No reminders arrive during quiet hours, so your evenings and sleep stay calm.
      </Text>
      <Card padding={0}>
        <SwitchRow title="Quiet hours" description={q.enabled ? `${formatClock(q.start)} to ${formatClock(q.end)}` : 'Off'} value={q.enabled} onValueChange={(on) => set({ enabled: on })} />
      </Card>
      {group('Starts', STARTS, q.start, 'start')}
      {group('Ends', ENDS, q.end, 'end')}
      <Note tone="neutral" icon="info">
        A reminder set inside quiet hours moves to when they end, so it still reaches you in the morning.
      </Note>
    </SettingsLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignSelf: 'center', width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
