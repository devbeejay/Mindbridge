import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, heroTitleStyle, MoodFace } from '@/components/checkin';
import { ListRow } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { goHome, goHomeThen } from '@/features/checkin/navigation';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { space } from '@/theme';

/**
 * Figma: Flow 2 / Check-in 3 · Rough day follow-up (419:1100). Shown instead of
 * Saved when the mood is Rough. No reminder offer after this one.
 */
export default function RoughDayScreen() {
  const { today } = useCheckIns();
  const headingRef = useFocusOnMount();
  if (!today) return <Redirect href="/" />;

  return (
    <CheckInLayout>
      <View style={styles.hero}>
        <MoodFace mood="rough" size={96} />
        <View ref={headingRef} accessible accessibilityRole="header">
          <Text style={heroTitleStyle}>That sounds hard.</Text>
        </View>
        <Text color="textMuted" style={styles.center}>
          Your check-in is saved. Want something that might help right now?
        </Text>
      </View>
      <ListRow icon="wind" title="Breathe for 1 minute" subtitle="Slow your body down first" onPress={() => goHomeThen('/breathe')} />
      <ListRow icon="book" title="Write it out" subtitle="Private, just for you" onPress={() => goHomeThen('/journal')} />
      <ListRow icon="heart" tone="help" title="Need help now?" subtitle="Free support, any time" onPress={() => router.push('/need-help')} />
      <Button variant="secondary" label="Not now" onPress={goHome} />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: space.xs },
  center: { textAlign: 'center' },
});
