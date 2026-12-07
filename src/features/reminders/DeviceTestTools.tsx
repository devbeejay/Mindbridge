import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';

import { Overline } from '@/components/journal';
import { Button, Card, Text } from '@/components/ui';
import { listScheduled, scheduleTestReminder, type ScheduledSummary } from '@/services/notifications/scheduler';
import { useTheme } from '@/theme';

/**
 * Only in test builds for a real phone (EXPO_PUBLIC_DEVICE_TEST=1, set by the
 * Android test build workflow). Never shown in store builds or web previews.
 */
export const DEVICE_TEST_TOOLS = Platform.OS !== 'web' && process.env.EXPO_PUBLIC_DEVICE_TEST === '1';

/** Test reminders and a list of what the phone has scheduled, so quiet hours can be checked on a device. */
export function DeviceTestTools() {
  const t = useTheme();
  const [items, setItems] = useState<ScheduledSummary[] | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setItems(await listScheduled());
    } catch (e) {
      setStatus(`Could not read scheduled reminders: ${String(e)}`);
    }
  }, []);

  useEffect(() => {
    listScheduled().then(setItems, (e) => setStatus(`Could not read scheduled reminders: ${String(e)}`));
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void refresh());
    return () => sub.remove();
  }, [refresh]);

  const send = async (seconds: number, label: string) => {
    try {
      await scheduleTestReminder(seconds);
      setStatus(`Test reminder set for ${label}.`);
      await refresh();
    } catch (e) {
      setStatus(`Could not schedule: ${String(e)}`);
    }
  };

  return (
    <View style={{ gap: t.spacing[2] }}>
      <Overline>DEVICE TEST TOOLS</Overline>
      <Card style={{ gap: t.spacing[3] }}>
        <Text variant="caption" color="inkMuted">
          Only in test builds. Use these to check that reminders arrive on this phone.
        </Text>
        <Button variant="outlineStrong" label="Send a test reminder in 10 seconds" onPress={() => send(10, '10 seconds from now')} />
        <Button variant="outlineStrong" label="Send one in 2 minutes" onPress={() => send(120, '2 minutes from now. Close the app and lock the phone')} />
        {status ? (
          <Text variant="caption" accessibilityLiveRegion="polite">
            {status}
          </Text>
        ) : null}
        <Text weight="semiBold">Scheduled on this phone</Text>
        {items == null ? (
          <Text variant="caption" color="inkMuted">
            Loading…
          </Text>
        ) : items.length === 0 ? (
          <Text variant="caption" color="inkMuted">
            Nothing scheduled. Reminders appear here once notifications are allowed and a reminder is on.
          </Text>
        ) : (
          items.map((n) => (
            <View key={n.id}>
              <Text variant="caption" weight="semiBold">
                {n.title || n.id}
              </Text>
              <Text variant="caption" color="inkMuted">
                {n.when}
              </Text>
            </View>
          ))
        )}
        <Button variant="text" label="Refresh list" onPress={refresh} />
      </Card>
    </View>
  );
}
