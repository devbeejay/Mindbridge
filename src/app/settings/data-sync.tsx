import { Platform, StyleSheet, View } from 'react-native';

import { SettingsLayout, SyncIcon } from '@/components/sync';
import { Button, Card, CardDivider, Note, SegmentedControl, SwitchRow, Text } from '@/components/ui';
import { dayAndTime, itemCount, kindLabel, timeAgo } from '@/features/sync/format';
import { useMinuteTick, useSync } from '@/features/sync/SyncContext';
import { setPreviewConnectivity, type SyncState } from '@/services/sync';
import { useTheme } from '@/theme';

const SHOW_PREVIEW_CONTROLS = Platform.OS === 'web' && process.env.EXPO_PUBLIC_PREVIEW_SYNC_CONTROLS === '1';
const LIST_LIMIT = 6;

type Row = { key: string; title: string; when: string; state: 'synced' | 'syncing' | 'waiting' };

function rows(s: SyncState): Row[] {
  const waiting: Row[] = [...s.pending].reverse().map((p) => ({
    key: p.key,
    title: kindLabel[p.kind],
    when: p.changedAt,
    state: s.inFlight.includes(p.key) || s.status === 'syncing' ? 'syncing' : 'waiting',
  }));
  const synced: Row[] = s.recent
    .filter((r) => !s.pending.some((p) => p.key === r.key))
    .map((r) => ({ key: r.key, title: kindLabel[r.kind], when: r.changedAt, state: 'synced' }));
  return [...waiting, ...synced].slice(0, LIST_LIMIT);
}

function headline(s: SyncState) {
  const n = s.pending.length;
  switch (s.status) {
    case 'syncing':
      return { title: `Syncing ${itemCount(s.progress?.total ?? n)}`, body: s.backOnline ? 'You are back online' : 'Sending your latest changes', tone: 'brand' as const };
    case 'offline':
      return { title: 'You are offline', body: n ? `${itemCount(n)} will sync when you reconnect` : 'Everything is saved on this device', tone: 'warning' as const };
    case 'waitingForWifi':
      return { title: 'Waiting for Wi-Fi', body: `${itemCount(n)} will sync on Wi-Fi`, tone: 'warning' as const };
    case 'error':
      return { title: 'Could not sync just now', body: `We will try again soon. ${itemCount(n)} safe on this device`, tone: 'warning' as const };
    default:
      if (n) return { title: `${itemCount(n)} waiting`, body: 'Syncing in a moment', tone: 'brand' as const };
      return {
        title: s.lastSyncedAt ? 'Everything is synced' : 'Nothing to sync yet',
        body: s.lastSyncedAt ? `Last synced ${timeAgo(s.lastSyncedAt)}` : 'Check-ins and journal entries sync after you save them',
        tone: 'brand' as const,
      };
  }
}

/** Figma Flow 6: Data and sync (349:1061). */
export default function DataSyncScreen() {
  const t = useTheme();
  const s = useSync();
  useMinuteTick();
  const head = headline(s);
  const list = rows(s);
  const warn = head.tone === 'warning';
  const progress = s.progress && s.progress.total ? s.progress.done / s.progress.total : null;
  const onMobileData = s.connectivity.online && s.connectivity.type === 'cellular';

  return (
    <SettingsLayout
      title="Data and sync"
      footer={
        <View style={{ gap: t.spacing[2] }}>
          {s.settings.wifiOnly && onMobileData && s.pending.length > 0 ? (
            <Text variant="caption" color="inkMuted" style={styles.center}>
              Sync now uses mobile data this once.
            </Text>
          ) : null}
          <Button
            variant="outlineStrong"
            label="Sync now"
            icon={<SyncIcon name="sync" color={s.connectivity.online ? t.colors.green700 : t.colors.inkMuted} size={18} />}
            loading={s.status === 'syncing'}
            loadingLabel="Syncing…"
            disabled={!s.connectivity.online || !s.pending.length}
            accessibilityHint={!s.connectivity.online ? 'Available when you are back online' : !s.pending.length ? 'Nothing is waiting' : undefined}
            onPress={() => s.service.syncNow({ force: true })}
          />
        </View>
      }>
      {/* Figma "Sync status" (349:1081) */}
      <View
        accessible
        accessibilityRole="summary"
        accessibilityLiveRegion="polite"
        aria-live="polite"
        accessibilityLabel={`${head.title}. ${head.body}.`}
        style={[
          styles.status,
          {
            backgroundColor: warn ? t.colors.helpBg : t.colors.greenSoft,
            borderRadius: t.radii.lg,
            padding: t.spacing[4],
            gap: t.spacing[3],
            borderWidth: t.mode === 'highContrast' ? t.sizes.hairline : 0,
            borderColor: t.colors.border,
          },
        ]}>
        <View style={[styles.row, { gap: t.spacing[3] }]}>
          <View style={[styles.badge, { backgroundColor: warn ? t.colors.helpIcon : t.colors.green700 }]}>
            {s.status === 'offline' ? <SyncIcon name="wifiOff" color={t.colors.onPrimary} size={20} /> : <SyncIcon name="sync" size={20} />}
          </View>
          <View style={styles.flex}>
            <Text weight="semiBold" color={warn ? 'helpInk' : 'pine'}>
              {head.title}
            </Text>
            <Text variant="caption" color={warn ? 'helpInk' : 'inkMuted'}>
              {head.body}
            </Text>
          </View>
        </View>
        {progress != null ? (
          <View style={[styles.track, { backgroundColor: t.colors.surface }]}>
            <View style={[styles.fill, { width: `${Math.max(8, progress * 100)}%`, backgroundColor: t.colors.green700 }]} />
          </View>
        ) : null}
      </View>

      {list.length ? (
        <Card padding={0}>
          {list.map((r, i) => (
            <View key={r.key}>
              {i > 0 ? <CardDivider /> : null}
              <View
                accessible
                accessibilityLabel={`${r.title}, ${dayAndTime(r.when)}, ${r.state === 'synced' ? 'synced' : r.state === 'syncing' ? 'syncing' : 'waiting to sync'}`}
                style={[styles.row, { padding: t.spacing[4], gap: t.spacing[3] }]}>
                <View style={styles.flex}>
                  <Text weight="semiBold">{r.title}</Text>
                  <Text variant="caption" color="inkMuted">
                    {dayAndTime(r.when)}
                  </Text>
                </View>
                <View style={[styles.row, { gap: 4 }]}>
                  <SyncIcon
                    name={r.state === 'synced' ? 'check' : r.state === 'syncing' ? 'sync' : 'cloud'}
                    color={r.state === 'synced' ? t.colors.green700 : t.colors.inkMuted}
                    size={16}
                  />
                  <Text variant="caption" color={r.state === 'synced' ? 'green700' : 'inkMuted'}>
                    {r.state === 'synced' ? 'Synced' : r.state === 'syncing' ? 'Syncing' : 'Waiting'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      <Card padding={0}>
        <SwitchRow
          title="Sync on Wi-Fi only"
          description="Saves mobile data"
          value={s.settings.wifiOnly}
          onValueChange={(on) => s.service.updateSettings({ wifiOnly: on })}
        />
        <CardDivider />
        <SwitchRow
          title="Low-data mode"
          description="Lighter screens and no autoplay"
          value={s.settings.lowData}
          onValueChange={(on) => s.service.updateSettings({ lowData: on })}
        />
      </Card>

      <Note icon="lock">Everything is stored on this device first, so nothing is lost if you go offline.</Note>

      {SHOW_PREVIEW_CONTROLS ? (
        <Card variant="sunken" gap={2}>
          <Text variant="labelStrong">Preview only: connection</Text>
          <SegmentedControl
            options={[
              { value: 'wifi', label: 'Wi-Fi' },
              { value: 'cellular', label: 'Mobile' },
              { value: 'offline', label: 'Offline' },
            ]}
            value={!s.connectivity.online ? 'offline' : s.connectivity.type === 'cellular' ? 'cellular' : 'wifi'}
            onChange={(v) =>
              setPreviewConnectivity(
                v === 'offline' ? { online: false, type: 'none' } : { online: true, type: v === 'cellular' ? 'cellular' : 'wifi' },
              )
            }
          />
        </Card>
      ) : null}
    </SettingsLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  status: {},
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
});
