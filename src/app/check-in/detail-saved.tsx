import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, heroTitleStyle, MoodFace, Tag } from '@/components/checkin';
import { ListRow } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { energyOptions, moodById, PATTERN_MIN_CHECKINS, sleepOptions, workloadOptions } from '@/features/checkin/moods';
import { finishCheckIn, goHomeThen } from '@/features/checkin/navigation';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { colors, space } from '@/theme';

/** Figma: Flow 2 / Check-in 4 · Detail saved (419:1139). */
export default function DetailSavedScreen() {
  const { today, checkIns, reminderPrefs } = useCheckIns();
  const headingRef = useFocusOnMount();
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

  return (
    <CheckInLayout>
      <View style={styles.hero}>
        <MoodFace mood={today.mood} size={72} />
        <View ref={headingRef} accessible accessibilityRole="header">
          <Text style={heroTitleStyle}>Detail saved</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text variant="label2" weight="semiBold" color="textMuted">
          Today
        </Text>
        <View style={styles.tags}>
          {tags.map((t) => (
            <Tag key={t.label} label={t.label} tone={t.tone} />
          ))}
        </View>
      </View>

      {remaining > 0 && (
        <View style={styles.pattern}>
          <Text variant="label2" weight="semiBold" color="primary">
            Too early to tell
          </Text>
          <Text style={styles.patternBody}>
            We need about {PATTERN_MIN_CHECKINS} check-ins before we can say what affects your mood. For now, just notice how{' '}
            {d.workload === 'heavy' ? 'heavy days' : 'your days'} feel.
          </Text>
        </View>
      )}

      <ListRow icon="wind" title="Take a 2-minute break" subtitle="Breathing, any time today" onPress={() => goHomeThen('/breathe')} />
      <Button label="Done" onPress={() => finishCheckIn(reminderPrefs)} />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: space.xs },
  card: { gap: space.sm, padding: space.base, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  pattern: { gap: 6, padding: space.base, borderRadius: 20, backgroundColor: colors.primarySoft },
  patternBody: { lineHeight: 22 },
});
