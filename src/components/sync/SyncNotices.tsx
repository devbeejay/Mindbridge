import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Note, Tag, Text, Touchable } from '@/components/ui';
import { itemCount, timeAgo } from '@/features/sync/format';
import { useMinuteTick, useSync } from '@/features/sync/SyncContext';
import { useTheme } from '@/theme';

import { SyncIcon } from './icons';

/** Figma Flow 6 / Home (offline) "Offline banner" (349:1014). Shows only while offline. */
export function OfflineBanner() {
  const { connectivity } = useSync();
  if (connectivity.online) return null;
  return (
    <Note tone="warning" icon="wifiOff" live>
      <Text variant="labelStrong" color="helpInk">
        You are offline
      </Text>
      {'\n'}Check-ins, journal and exercises still work. We will sync when you are back online.
    </Note>
  );
}

/** Short status line: "Last synced 12 min ago · 2 items waiting". */
export function syncSummary(s: Pick<ReturnType<typeof useSync>, 'pending' | 'lastSyncedAt' | 'status'>, now = new Date()) {
  const waiting = s.pending.length;
  const last = s.lastSyncedAt ? `Last synced ${timeAgo(s.lastSyncedAt, now)}` : 'Not synced yet';
  if (s.status === 'syncing') return `Syncing ${itemCount(waiting)}`;
  if (!waiting) return s.lastSyncedAt ? `${last} · all saved` : 'Everything is saved on this device';
  return `${last} · ${itemCount(waiting)} waiting`;
}

/**
 * Figma Flow 6 / Home (offline) "Last synced" (349:1057). Shown when there is
 * something to say (offline, items waiting, a failed attempt); opens Data and sync.
 */
export function SyncFootnote({ always = false }: { always?: boolean }) {
  const t = useTheme();
  const s = useSync();
  useMinuteTick();
  if (!s.ready) return null;
  if (!always && s.connectivity.online && !s.pending.length) return null;
  const text = syncSummary(s);
  return (
    <Touchable
      accessibilityRole="link"
      accessibilityLabel={`${text}. Data and sync`}
      onPress={() => router.push('/settings/data-sync')}
      style={[styles.footnote, { minHeight: t.sizes.tapMin, borderRadius: t.radii.md }]}>
      <SyncIcon name="cloud" color={t.colors.inkMuted} size={16} />
      <Text variant="caption" color="inkMuted">
        {text}
      </Text>
    </Touchable>
  );
}

/**
 * Figma Flow 6 / Check-in 1 · Saved (offline) pill (464:1076). Figma reuses the
 * streak pill's flame; a cloud reads better for "syncs later", so that is used.
 */
export function SavedOfflineTag() {
  const t = useTheme();
  const { connectivity } = useSync();
  if (connectivity.online) return null;
  return (
    <View style={styles.center}>
      <Tag label="Saved on this device · syncs later" icon={<SyncIcon name="cloud" color={t.colors.green700} size={16} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  footnote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'center', paddingHorizontal: 8 },
  center: { flexDirection: 'row', justifyContent: 'center' },
});
