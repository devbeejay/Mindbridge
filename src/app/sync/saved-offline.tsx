import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SyncIcon } from '@/components/sync';
import { Button, Tag, Text } from '@/components/ui';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { itemCount } from '@/features/sync/format';
import { useSync } from '@/features/sync/SyncContext';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/theme';

/**
 * Figma Flow 6: Saved offline (sheet) (349:1143). Shown after a journal entry
 * is saved with no connection. Bottom sheet on phones, centred dialog on
 * tablets and desktops.
 */
export default function SavedOfflineSheet() {
  const t = useTheme();
  const layout = useLayout();
  const insets = useSafeAreaInsets();
  const { pending, connectivity } = useSync();
  const headingRef = useFocusOnMount();
  const sheet = layout.device === 'mobile';

  const backToJournal = () => router.replace('/journal');
  const writeAnother = () => router.replace('/journal/entry');

  return (
    <View style={[styles.fill, { backgroundColor: t.colors.scrim, justifyContent: sheet ? 'flex-end' : 'center' }]}>
      <Stack.Screen options={{ presentation: 'transparentModal', animation: 'fade' }} />
      {/* Tapping outside closes, like the sheet's grab handle. */}
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" accessibilityRole="button" onPress={backToJournal} />
      <View
        accessibilityViewIsModal
        aria-modal
        role="dialog"
        style={[
          styles.card,
          {
            backgroundColor: t.colors.surface,
            gap: t.spacing[3],
            padding: t.spacing[6],
            paddingBottom: sheet ? t.spacing[6] + insets.bottom : t.spacing[6],
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderBottomLeftRadius: sheet ? 0 : 28,
            borderBottomRightRadius: sheet ? 0 : 28,
            width: sheet ? '100%' : 480,
            maxWidth: '100%',
            alignSelf: 'center',
          },
        ]}>
        {sheet ? <View style={[styles.handle, { backgroundColor: t.colors.border }]} aria-hidden /> : null}
        <View style={[styles.ring, { backgroundColor: t.colors.greenSoft }]} aria-hidden>
          <View style={[styles.check, { backgroundColor: t.colors.green700 }]}>
            <SyncIcon name="check" size={24} />
          </View>
        </View>
        <View ref={headingRef} accessible accessibilityRole="header">
          <Text variant="title1" style={styles.center}>
            Saved on this device
          </Text>
        </View>
        <Text color="inkMuted" style={styles.center}>
          {connectivity.online
            ? 'Your entry is safe. It will sync in a moment.'
            : 'You are offline, so we kept your entry safe. It will sync as soon as you reconnect.'}
        </Text>
        {pending.length > 0 ? (
          <View style={styles.centerRow}>
            <Tag tone="warning" icon="wifiOff" label={`${itemCount(pending.length)} waiting to sync`} />
          </View>
        ) : null}
        <View style={{ gap: t.spacing[3], marginTop: t.spacing[2] }}>
          <Button label="Back to journal" onPress={backToJournal} />
          <Button variant="soft" label="Write another" onPress={writeAnother} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { alignItems: 'stretch' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginTop: -8, marginBottom: 8 },
  ring: { alignSelf: 'center', width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  check: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  centerRow: { flexDirection: 'row', justifyContent: 'center' },
});
