import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, HeroTitle, MoodFace } from '@/components/checkin';
import { Button, Card, ListRow, Tag, Text } from '@/components/ui';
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
          <HeroTitle>Detail saved</HeroTitle>
        </View>
      </View>

      <Card gap={3}>
        <Text variant="label2" weight="semiBold" color="textMuted">
          Today
        </Text>
        <View style={styles.tags}>
          {tags.map((t) => (
            <Tag key={t.label} label={t.label} tone={t.tone} />
          ))}
        </View>
      </Card>

      {remaining > 0 && (
        <Card variant="sunken" gap={1} style={styles.pattern}>
          <Text variant="label2" weight="semiBold" color="primary">
            Too early to tell
          </Text>
          <Text style={styles.patternBody}>
            We need about {PATTERN_MIN_CHECKINS} check-ins before we can say what affects your mood. For now, just notice how{' '}
            {d.workload === 'heavy' ? 'heavy days' : 'your days'} feel.
          </Text>
        </Card>
      )}

      <ListRow icon="wind" title="Take a breathing break" subtitle="Short exercises, any time today" onPress={() => goHomeThen('/breathe')} />
      <Button label="Done" onPress={() => finishCheckIn(reminderPrefs)} />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: space.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  pattern: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  patternBody: { lineHeight: 22 },
});
