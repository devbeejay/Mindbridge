import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Switch, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { Card, CardDivider, Note, OnboardingLayout } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { formatClock } from '@/features/checkin/dates';
import { goHome } from '@/features/checkin/navigation';
import { notificationService } from '@/services/notifications';
import { colors, fontFamily, minTapTarget, radius, space } from '@/theme';

/** Times offered by the reminder chip; tapping moves to the next one. */
const REMINDER_TIMES = ['20:00', '21:00', '07:00', '12:00', '18:00'];

/**
 * Figma: Flow 2 / Notification permission (349:837), shown once after the
 * first check-in. The "denied" state (phone blocks notifications) is not in
 * Figma; it follows the same layout and points to system settings.
 * Choices are saved now; scheduling the reminders comes with Flow 6.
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
        <Pressable accessibilityRole="button" onPress={notNow} style={styles.skip} hitSlop={4}>
          <Text variant="label2" weight="medium" color="primary">
            Skip
          </Text>
        </Pressable>
      }
      footer={
        <View style={styles.actions}>
          {denied ? (
            <Button label="Open settings" onPress={openSettings} />
          ) : (
            <Button label="Allow notifications" loading={busy} onPress={allow} />
          )}
          <Pressable accessibilityRole="button" onPress={notNow} style={styles.textButton}>
            <Text variant="label2" weight="medium" color="primary">
              {denied ? 'Continue without reminders' : 'Not now'}
            </Text>
          </Pressable>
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
            ? 'Your phone is blocking notifications from MindBridge, so reminders cannot reach you. You can turn them on in Settings.'
            : 'One calm nudge a day. No red badges, no guilt.'}
        </Text>
      </View>

      {denied ? (
        <Note icon="info">Check-ins, breathing and Get help all work without reminders.</Note>
      ) : (
        <>
          <Card>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text weight="semiBold" style={styles.rowTitle}>
                  Daily check-in reminder
                </Text>
                <Text variant="label3" color="textMuted">
                  A quick prompt at a time you choose
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Reminder time, ${formatClock(time)}`}
                accessibilityHint="Changes to the next time"
                onPress={nextTime}
                style={({ pressed }) => [styles.timeChip, pressed && { opacity: 0.85 }]}>
                <Text weight="medium" style={{ color: colors.textOnPrimary }}>
                  {formatClock(time)}
                </Text>
              </Pressable>
            </View>
            <CardDivider />
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: streakNudge }}
              accessibilityLabel="Streak nudge. Only if you are about to miss a day"
              onPress={() => setStreakNudge((v) => !v)}
              style={styles.row}>
              <View style={styles.flex1}>
                <Text weight="semiBold" style={styles.rowTitle}>
                  Streak nudge
                </Text>
                <Text variant="label3" color="textMuted">
                  Only if you are about to miss a day
                </Text>
              </View>
              <Switch
                value={streakNudge}
                onValueChange={setStreakNudge}
                trackColor={{ true: colors.primary, false: colors.border }}
                thumbColor={colors.background}
                ios_backgroundColor={colors.border}
                aria-hidden
              />
            </Pressable>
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
  skip: { minHeight: minTapTarget, minWidth: minTapTarget, alignItems: 'flex-end', justifyContent: 'center' },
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
  rowTitle: { color: colors.heading },
  timeChip: {
    minHeight: minTapTarget,
    paddingHorizontal: space.base,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  actions: { gap: 10, alignItems: 'stretch' },
  textButton: { minHeight: minTapTarget, alignItems: 'center', justifyContent: 'center' },
});
