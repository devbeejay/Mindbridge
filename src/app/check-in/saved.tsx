import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, HeroTitle, MoodFace, StreakPill } from '@/components/checkin';
import { SavedOfflineTag } from '@/components/sync';
import { useIsOffline } from '@/features/sync/SyncContext';
import { Button, Card, ListRow, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { moodById } from '@/features/checkin/moods';
import { finishCheckIn, goHome, goHomeThenExercise } from '@/features/checkin/navigation';
import { suggestedBreathing } from '@/features/exercises/suggestion';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { space } from '@/theme';

/** Figma: Flow 2 / Check-in 1 · Saved (419:1023), and Flow 6 / Check-in 1 · Saved (offline) (464:1076). */
export default function CheckInSavedScreen() {
  const { today, streak, reminderPrefs, setChangingMood } = useCheckIns();
  const headingRef = useFocusOnMount();
  const offline = useIsOffline();
  if (!today) return <Redirect href="/" />;
  const mood = moodById[today.mood];

  return (
    <CheckInLayout>
      <View style={styles.hero}>
        <MoodFace mood={today.mood} size={96} />
        <View ref={headingRef} accessible accessibilityRole="header">
          <HeroTitle>{mood.label}. Saved.</HeroTitle>
        </View>
        {/* Figma shows the offline pill in the streak pill's place. */}
        {offline ? <SavedOfflineTag /> : streak > 0 && <StreakPill days={streak} />}
        <Button
          variant="text"
          label="Wrong mood? Change it"
          onPress={() => {
            setChangingMood(true);
            goHome();
          }}
        />
      </View>

      <Card gap={3}>
        <Text variant="body1" weight="semiBold" accessibilityRole="header">
          Add a little detail?
        </Text>
        <Text variant="body3" color="textMuted">
          Takes about 20 seconds. Skip anything you like.
        </Text>
        <Button label="Add detail" onPress={() => router.push('/check-in/detail')} />
        <Button variant="secondary" label="Done for now" onPress={() => finishCheckIn(reminderPrefs)} />
      </Card>

      <Text variant="body1" weight="semiBold" accessibilityRole="header">
        Suggested for you
      </Text>
      <ListRow
        icon="wind"
        title={suggestedBreathing.title}
        subtitle="A gentle option for right now"
        onPress={() => goHomeThenExercise(suggestedBreathing.id)}
      />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: space.xs },
});
