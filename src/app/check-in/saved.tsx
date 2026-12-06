import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, heroTitleStyle, MoodFace, StreakPill, TextLink } from '@/components/checkin';
import { ListRow } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { moodById } from '@/features/checkin/moods';
import { finishCheckIn, goHome, goHomeThen } from '@/features/checkin/navigation';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { colors, space } from '@/theme';

/** Figma: Flow 2 / Check-in 1 · Saved (419:1023). */
export default function CheckInSavedScreen() {
  const { today, streak, reminderPrefs, setChangingMood } = useCheckIns();
  const headingRef = useFocusOnMount();
  if (!today) return <Redirect href="/" />;
  const mood = moodById[today.mood];

  return (
    <CheckInLayout>
      <View style={styles.hero}>
        <MoodFace mood={today.mood} size={96} />
        <View ref={headingRef} accessible accessibilityRole="header">
          <Text style={heroTitleStyle}>{mood.label}. Saved.</Text>
        </View>
        {streak > 0 && <StreakPill days={streak} />}
        <TextLink
          label="Wrong mood? Change it"
          onPress={() => {
            setChangingMood(true);
            goHome();
          }}
        />
      </View>

      <View style={styles.card}>
        <Text variant="body1" weight="semiBold" accessibilityRole="header">
          Add a little detail?
        </Text>
        <Text variant="body3" color="textMuted">
          Takes about 20 seconds. Skip anything you like.
        </Text>
        <Button label="Add detail" onPress={() => router.push('/check-in/detail')} />
        <Button variant="secondary" label="Done for now" onPress={() => finishCheckIn(reminderPrefs)} />
      </View>

      <Text variant="body1" weight="semiBold" accessibilityRole="header">
        Suggested for you
      </Text>
      <ListRow
        icon="wind"
        title="Box breathing, 2 min"
        subtitle="A gentle option for right now"
        onPress={() => goHomeThen('/breathe')}
      />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: space.xs },
  card: { gap: space.sm, padding: space.base, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
});
