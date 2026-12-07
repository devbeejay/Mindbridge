import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Overline } from '@/components/journal';
import { SettingsLayout, SyncIcon } from '@/components/sync';
import { Card, CardDivider, Chip, ListRow, Note, SelectGroup, SwitchRow, Text } from '@/components/ui';
import { formatClock } from '@/features/checkin/dates';
import { DEVICE_TEST_TOOLS, DeviceTestTools } from '@/features/reminders/DeviceTestTools';
import { quietHoursLabel, useReminderSettings } from '@/features/reminders/useReminderSettings';
import { inQuietHours, outsideQuietHours } from '@/services/reminders';
import { useTheme } from '@/theme';

/** Figma offers three times. A time picked elsewhere (the Flow 2 offer) is shown as a fourth chip. */
const TIMES = ['08:00', '12:30', '20:00'];

/** Figma Flow 6: Reminder settings, titled "Notifications" (349:890). */
export default function ReminderSettingsScreen() {
  const t = useTheme();
  const { prefs, update, permission, allow } = useReminderSettings();
  const times = TIMES.includes(prefs.reminderTime) ? TIMES : [...TIMES, prefs.reminderTime].sort();
  const moved = prefs.dailyReminder && inQuietHours(prefs.reminderTime, prefs.quietHours);

  return (
    <SettingsLayout title="Notifications">
      <View style={{ gap: t.spacing[2] }}>
        <Overline>PREVIEW</Overline>
        {/* What the daily reminder looks like on the lock screen. */}
        <View
          accessible
          accessibilityLabel="Preview of the reminder: How are you feeling today? Your 90-second check-in is ready whenever you are."
          style={[styles.preview, { backgroundColor: t.colors.surfaceSunken, borderColor: t.colors.border, borderRadius: t.radii.lg, gap: t.spacing[3], padding: t.spacing[4] }]}>
          <SyncIcon name="appIcon" />
          <View style={styles.flex}>
            <View style={styles.row}>
              <Text variant="caption" weight="semiBold" style={styles.flex}>
                MindBridge
              </Text>
              <Text variant="caption" color="inkMuted">
                now
              </Text>
            </View>
            <Text weight="semiBold">How are you feeling today?</Text>
            <Text variant="caption" color="inkMuted">
              Your 90-second check-in is ready whenever you are.
            </Text>
          </View>
        </View>
      </View>

      {permission === 'denied' || permission === 'undetermined' ? (
        <Note
          tone="warning"
          icon="alert"
          actionLabel={permission === 'denied' ? 'Open settings' : 'Allow'}
          onPress={allow}
          accessibilityLabel={
            permission === 'denied'
              ? 'Notifications are turned off for MindBridge on this phone. Open settings to turn them on.'
              : 'Notifications are not allowed yet. Allow notifications.'
          }>
          {permission === 'denied'
            ? 'Notifications are turned off for MindBridge on this phone, so reminders cannot arrive.'
            : 'Allow notifications so your reminders can arrive.'}
        </Note>
      ) : null}

      <Card padding={0}>
        <SwitchRow
          title="Daily check-in reminder"
          description="Pick the time that suits your day"
          value={prefs.dailyReminder}
          onValueChange={(on) => update({ dailyReminder: on })}
        />
        <SelectGroup
          label="Reminder time"
          layout="wrap"
          gap={2}
          style={{ paddingHorizontal: t.spacing[4], paddingBottom: t.spacing[4], marginTop: -t.spacing[1] }}>
          {times.map((time) => (
            <Chip
              key={time}
              fill={false}
              label={formatClock(time)}
              selected={prefs.dailyReminder && prefs.reminderTime === time}
              onPress={() => update({ reminderTime: time, dailyReminder: true })}
            />
          ))}
        </SelectGroup>
        <CardDivider />
        <SwitchRow
          title="Streak nudge"
          description="Only if you are about to miss a day"
          value={prefs.streakNudge}
          onValueChange={(on) => update({ streakNudge: on })}
        />
        <CardDivider />
        <SwitchRow
          title="Weekly reflection"
          description="Sunday evening, when it is ready"
          value={prefs.weeklyReflection}
          onValueChange={(on) => update({ weeklyReflection: on })}
        />
      </Card>

      <ListRow
        icon={<SyncIcon name="moon" color={t.colors.green700} />}
        title="Quiet hours"
        subtitle={quietHoursLabel(prefs.quietHours)}
        onPress={() => router.push('/settings/quiet-hours')}
      />

      {moved ? (
        <Note tone="neutral" icon="info" live>
          {`${formatClock(prefs.reminderTime)} is inside quiet hours, so your daily reminder will arrive at ${formatClock(
            outsideQuietHours(prefs.reminderTime, prefs.quietHours),
          )}.`}
        </Note>
      ) : null}

      <Note icon={<SyncIcon name="bell" color={t.colors.green700} />}>
        Reminders are scheduled on this device, so they also arrive when you are offline.
      </Note>

      {DEVICE_TEST_TOOLS ? <DeviceTestTools /> : null}
    </SettingsLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  preview: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1 },
});
