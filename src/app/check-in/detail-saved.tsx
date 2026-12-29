import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MoodFace } from '@/components/checkin';
import { Button, Card, ListRow, Tag, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { energyOptions, moodById, PATTERN_MIN_CHECKINS, sleepOptions, workloadOptions } from '@/features/checkin/moods';
import { finishCheckIn, goHomeThen } from '@/features/checkin/navigation';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { elevation, useTheme } from '@/theme';

/**
 * Figma: Flow 2 / Check-in 4 · Detail saved (419:1139), shown as a pop-up
 * (8 Dec 2026, Roseline asked): Today stays visible behind a scrim, so saving
 * detail feels like a confirmation rather than another page.
 * Phones: a bottom sheet. Tablets and desktops: a centred dialog.
 * Tapping outside, Escape (web) or Back (Android) closes it like Done.
 */
export default function DetailSavedScreen() {
  const { today, checkIns, reminderPrefs } = useCheckIns();
  const headingRef = useFocusOnMount();
  const layout = useLayout();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const done = () => finishCheckIn(reminderPrefs);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finishCheckIn(reminderPrefs);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reminderPrefs]);

  if (!today) return <Redirect href="/" />;

  const d = today.detail ?? {};
  const tags: { label: string; tone?: 'warning' }[] = [{ label: `${moodById[today.mood].label} mood` }];
  const energy = energyOptions.find((o) => o.value === d.energy);
  const sleep = sleepOptions.find((o) => o.value === d.sleep);
  const workload = workloadOptions.find((o) => o.value === d.workload);
  if (energy) tags.push({ label: energy.tag });
  if (sleep) tags.push({ label: sleep.tag });
  if (workload) tags.push({ label: workload.tag, tone: d.workload === 'heavy' ? 'warning' : undefined });

  const remaining = PATTERN_MIN_CHECKINS - checkIns.length;
  const sheet = layout.device === 'mobile';

  return (
    <View style={[styles.fill, sheet ? styles.bottom : styles.centre]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={done}
        style={[StyleSheet.absoluteFill, { backgroundColor: t.colors.scrim }]}
      />
      <View
        accessibilityViewIsModal
        aria-modal
        role="dialog"
        aria-label="Detail saved"
        style={[
          styles.panel,
          elevation.sheet,
          {
            backgroundColor: t.colors.surface,
            maxWidth: sheet ? undefined : 520,
            borderTopLeftRadius: t.radii.xl,
            borderTopRightRadius: t.radii.xl,
            borderBottomLeftRadius: sheet ? 0 : t.radii.xl,
            borderBottomRightRadius: sheet ? 0 : t.radii.xl,
            maxHeight: sheet ? '90%' : '85%',
          },
        ]}>
        <ScrollView
          contentContainerStyle={{
            gap: t.spacing[4],
            padding: t.spacing[sheet ? 4 : 6],
            paddingTop: sheet ? t.spacing[3] : t.spacing[6],
            paddingBottom: (sheet ? insets.bottom : 0) + t.spacing[sheet ? 4 : 6],
          }}>
          {sheet ? <View style={[styles.grabber, { backgroundColor: t.colors.border }]} aria-hidden /> : null}

          <View style={[styles.row, { gap: t.spacing[3] }]}>
            <MoodFace mood={today.mood} size={48} />
            <View ref={headingRef} accessible accessibilityRole="header" style={styles.flex}>
              <Text variant="title2">Detail saved</Text>
            </View>
          </View>

          <View style={[styles.tags, { gap: t.spacing[2] }]} accessibilityLabel={`Today: ${tags.map((x) => x.label).join(', ')}`}>
            {tags.map((x) => (
              <Tag key={x.label} label={x.label} tone={x.tone} />
            ))}
          </View>

          {remaining > 0 && (
            <Card variant="fresh" gap={1}>
              <Text variant="labelStrong" color="green700">
                Too early to tell
              </Text>
              <Text>
                We need about {PATTERN_MIN_CHECKINS} check-ins before we can say what affects your mood. For now, just notice how{' '}
                {d.workload === 'heavy' ? 'heavy days' : 'your days'} feel.
              </Text>
            </Card>
          )}

          <ListRow
            icon="wind"
            tone="calm"
            title="Take a breathing break"
            subtitle="Short exercises, any time today"
            onPress={() => goHomeThen('/breathe')}
          />
          <Button label="Done" onPress={done} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bottom: { justifyContent: 'flex-end' },
  centre: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  panel: { width: '100%', alignSelf: 'center', overflow: 'hidden' },
  grabber: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap' },
});
