import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { OnboardingLayout } from '@/components/onboarding';
import { Button, Card, CardDivider, Note, SwitchRow, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { formatClock } from '@/features/checkin/dates';
import { goHome } from '@/features/checkin/navigation';
import { notificationService } from '@/services/notifications';
import { colors, fontFamily, radius, space } from '@/theme';

/** Times offered by the reminder chip; tapping moves to the next one. */
const REMINDER_TIMES = ['20:00', '21:00', '07:00', '12:00', '18:00'];

/**
 * Figma: Flow 2 / Notification permission (349:837), shown once after the
 * first check-in. The "denied" state (phone blocks notifications) is not in
 * Figma; it follows the same layout and points to system settings.
 * Saved choices are scheduled on the device by ReminderSync (Flow 6).
 */
export default function RemindersScreen() {
  const { reminderPrefs, saveReminderPrefs } = useCheckIns();
  const [time, setTime] = useState(reminderPrefs.reminderTime);
  const [streakNudge, setStreakNudge] = useState(reminderPrefs.streakNudge);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);

  // Back from system settings: if notifications are on now, we are done.
  useEffect(() => {
    if (!denied) return;
    const sub = AppState.addEventListener('change', async (s) => {
      if (s === 'active' && (await notificationService.getPermission()) === 'granted') goHome();
    });
    return () => sub.remove();
  }, [denied]);

  const save = (enabled: boolean) =>
    saveReminderPrefs({
      ...reminderPrefs,
      promptedAt: new Date().toISOString(),
      dailyReminder: enabled,
      reminderTime: time,
      streakNudge: enabled && streakNudge,
    });

  const notNow = async () => {
    await save(false);
    goHome();
  };

  const allow = async () => {
    setBusy(true);
    const result = await notificationService.requestPermission();
    await save(true);
    setBusy(false);
    if (result === 'granted') goHome();
    else setDenied(true);
  };

  const openSettings = async () => {
    await notificationService.openSettings();
    if ((await notificationService.getPermission()) === 'granted') goHome();
  };

  const nextTime = () => setTime((t) => REMINDER_TIMES[(REMINDER_TIMES.indexOf(t) + 1) % REMINDER_TIMES.length]);

  return (
    <OnboardingLayout
      gap={22}
      onBack={() => (router.canGoBack() ? router.back() : goHome())}
      headerRight={
        <Button variant="text" label="Skip" accessibilityLabel="Skip reminders" onPress={notNow} />
      }
      footer={
        <View style={styles.actions}>
          {denied ? (
            <Button label="Open settings" onPress={openSettings} />
          ) : (
            <Button label="Allow notifications" loading={busy} onPress={allow} />
          )}
          <Button variant="text" label={denied ? 'Continue without reminders' : 'Not now'} onPress={notNow} style={styles.selfCenter} />
        </View>
      }>
      <View style={styles.hero} aria-hidden>
        <View style={[styles.badge, denied && { backgroundColor: colors.textMuted }]}>
          <FlowIcon name="bell" />
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text accessibilityRole="header" style={styles.title}>
          {denied ? 'Notifications are turned off' : 'Gentle reminders, only if you want them'}
        </Text>
        <Text variant="body3" color="textMuted" style={styles.center}>
          {denied
            ? 'Your phone is blocking notifications from MindBridge, so reminders can’t reach you. You can turn them on in Settings.'
            : 'One calm nudge a day. No red badges, no guilt.'}
        </Text>
      </View>

      {denied ? (
        <Note icon="info">Check-ins, breathing and Get help all work without reminders.</Note>
      ) : (
        <>
          <Card padding={0}>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text variant="labelStrong" color="pine">
                  Daily check-in reminder
                </Text>
                <Text variant="caption" color="inkMuted">
                  A quick prompt at a time you choose
                </Text>
              </View>
              <Button
                label={formatClock(time)}
                accessibilityLabel={`Reminder time, ${formatClock(time)}`}
                accessibilityHint="Moves the reminder to the next time option"
                fullWidth={false}
                onPress={nextTime}
              />
            </View>
            <CardDivider />
            <SwitchRow
              title="Streak nudge"
              description="Only if you are about to miss a day"
              value={streakNudge}
              onValueChange={setStreakNudge}
            />
          </Card>
          <Note icon="info">You can change or turn these off any time in Profile.</Note>
        </>
      )}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  center: { textAlign: 'center' },
  selfCenter: { alignSelf: 'center' },
  hero: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: 76,
    height: 76,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { gap: space.xs },
  title: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.15, color: colors.heading, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.base },
  actions: { gap: 10, alignItems: 'stretch' },
});
