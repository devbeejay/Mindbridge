import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StreakPill } from '@/components/checkin';
import { ExerciseIcon, PlayerHeader } from '@/components/exercises';
import { ContentColumn } from '@/components/layout';
import { Button, Chip, GetHelpButton, SelectGroup, Text } from '@/components/ui';
import { exerciseById } from '@/features/exercises/content';
import { minutesPhrase } from '@/features/exercises/engine';
import { practiceStreak } from '@/features/exercises/session';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { exerciseSessionStore, type ExerciseSession } from '@/services/exercises';
import { useTheme } from '@/theme';

const feelings: { value: NonNullable<ExerciseSession['feeling']>; label: string }[] = [
  { value: 'calmer', label: 'Calmer' },
  { value: 'same', label: 'About the same' },
  { value: 'tense', label: 'Still tense' },
];

/**
 * Figma Flow 4: Session complete (348:1184), and its "exited early" version
 * (not in Figma): softer title, same check-in, plus Start again.
 */
export default function SessionCompleteScreen() {
  const t = useTheme();
  const c = t.colors;
  const params = useLocalSearchParams<{ id?: string; session?: string; seconds?: string; early?: string }>();
  const exercise = params.id ? exerciseById[params.id] : undefined;
  const early = params.early === '1';
  const seconds = Number(params.seconds ?? 0) || 0;
  const [feeling, setFeeling] = useState<ExerciseSession['feeling']>();
  const [streak, setStreak] = useState(0);
  const headingRef = useFocusOnMount();

  useEffect(() => {
    exerciseSessionStore
      .list()
      .then((all) => setStreak(practiceStreak(all)))
      .catch(() => {});
  }, []);

  const choose = (f: NonNullable<ExerciseSession['feeling']>) => {
    setFeeling(f);
    if (params.session) exerciseSessionStore.update(params.session, { feeling: f }).catch(() => {});
  };
  const done = () => router.replace('/breathe');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.surface }]} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn grow style={{ gap: t.spacing[4], paddingBottom: t.spacing[4] }}>
          <PlayerHeader title="" onClose={done} right={<GetHelpButton />} />
          <View style={[styles.hero, { gap: t.spacing[3] }]}>
            <View style={[styles.outer, { backgroundColor: c.greenSoft }]}>
              <View style={[styles.inner, { backgroundColor: c.green700 }]}>
                <ExerciseIcon name="check" color={c.onPrimary} size={32} />
              </View>
            </View>
            <View ref={headingRef} accessible accessibilityRole="header">
              <Text variant="title1" style={styles.center}>
                {early ? "You stopped early. That's okay." : 'Nice work.'}
              </Text>
            </View>
            <Text color="inkMuted" style={styles.center}>
              {seconds > 0
                ? `You gave yourself ${minutesPhrase(seconds)}. That ${early ? 'still ' : ''}counts.`
                : 'Taking a moment for yourself counts.'}
            </Text>
            {streak > 0 && !early && <StreakPill days={streak} />}
          </View>

          <View style={{ gap: t.spacing[3] }}>
            <Text variant="labelStrong" style={styles.center} aria-hidden>
              How do you feel now?
            </Text>
            <SelectGroup label="How do you feel now?" layout="wrap" style={styles.chips}>
              {feelings.map((f) => (
                <Chip key={f.value} label={f.label} fill={false} selected={feeling === f.value} onPress={() => choose(f.value)} />
              ))}
            </SelectGroup>
          </View>
          {feeling === 'tense' && (
            <Text color="inkMuted" style={styles.center}>
              That happens. Another exercise might help, or talk to someone with Get help.
            </Text>
          )}
        </ContentColumn>
      </ScrollView>
      <ContentColumn style={{ gap: t.spacing[3], paddingVertical: t.spacing[3] }}>
        {early && exercise && (
          <Button variant="text" fullWidth label="Start again" onPress={() => router.replace(`/exercise/${exercise.id}`)} />
        )}
        <Button
          variant="outlineStrong"
          label="Write it down"
          icon="book"
          onPress={() => router.replace('/journal/entry')}
        />
        <Button size="lg" label="Done" onPress={done} />
      </ContentColumn>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { alignItems: 'center', paddingTop: 8 },
  outer: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center' },
  inner: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  chips: { justifyContent: 'center' },
});
