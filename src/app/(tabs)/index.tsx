import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodFace, MoodPicker, StreakBanner } from '@/components/checkin';
import { FlowIcon } from '@/components/icons/FlowIcon';
import { ListRow } from '@/components/onboarding';
import { Button, GetHelpButton, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { formatTime, greeting } from '@/features/checkin/dates';
import { isRoughMood, moodById } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';
import { colors, fontFamily, radius, space } from '@/theme';

/**
 * Today tab. Figma Flow 2: "Home · one-tap check-in" (375:835) before today's
 * check-in, "Home · after check-in" (419:1174) once saved. Tapping Change
 * brings the faces back with today's mood selected and the "Saved at" toast.
 */
export default function TodayScreen() {
  const { ready, today, streak, saveMood, changingMood, setChangingMood } = useCheckIns();
  const { width } = useWindowDimensions();

  // Leaving Today ends "change mood" mode.
  useFocusEffect(useCallback(() => () => setChangingMood(false), [setChangingMood]));

  const onSelect = async (mood: MoodId) => {
    const wasChanging = changingMood && !!today;
    await saveMood(mood);
    if (isRoughMood(mood)) {
      setChangingMood(false);
      router.push('/check-in/rough-day');
    } else if (!wasChanging) {
      router.push('/check-in/saved');
    }
  };

  const showPicker = ready && (!today || changingMood);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.body, { gap: showPicker ? space.base : 14 }]}>
        <View style={styles.header}>
          {/* Figma: 28 at 390 wide. Narrower phones get 24 so the Get help pill still fits beside it. */}
          <Text accessibilityRole="header" style={[styles.greeting, width < 380 && styles.greetingNarrow]}>
            {greeting()}
          </Text>
          <GetHelpButton />
        </View>

        {showPicker && (
          <>
            <Text color="textMuted">How are you feeling right now?</Text>
            <MoodPicker selected={changingMood ? (today?.mood ?? null) : null} onSelect={onSelect} compact={width < 340} />
            {today && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Saved at ${formatTime(today.updatedAt)}. Add detail`}
                onPress={() => router.push('/check-in/detail')}
                style={({ pressed }) => [styles.toast, pressed && { opacity: 0.85 }]}>
                <FlowIcon name="checkGreen" />
                <Text variant="label2" weight="semiBold" color="primary" style={styles.flex1}>
                  Saved at {formatTime(today.updatedAt)}
                </Text>
                <Text variant="label2" weight="semiBold" color="primary">
                  Add detail
                </Text>
              </Pressable>
            )}
          </>
        )}

        {ready && today && !changingMood && (
          <>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <MoodFace mood={today.mood} size={48} />
                <View style={styles.flex1}>
                  <Text weight="semiBold">Checked in today</Text>
                  <Text variant="body3" color="textMuted">
                    {moodById[today.mood].label} at {formatTime(today.updatedAt)}
                  </Text>
                </View>
              </View>
              <View style={styles.actions}>
                <Button
                  variant="secondary"
                  label="Change"
                  accessibilityLabel="Change today's mood"
                  onPress={() => setChangingMood(true)}
                  style={styles.flex1}
                />
                <Button
                  variant="secondary"
                  label={today.detail ? 'Edit detail' : 'Add detail'}
                  onPress={() => router.push('/check-in/detail')}
                  style={styles.flex1}
                />
              </View>
            </View>
            {streak > 0 && <StreakBanner days={streak} />}
          </>
        )}

        {ready && (
          <>
            <Text variant="body1" weight="semiBold" accessibilityRole="header">
              Suggested for you
            </Text>
            <ListRow
              icon="wind"
              title="Box breathing, 2 min"
              subtitle="A gentle option for right now"
              onPress={() => router.navigate('/breathe')}
            />
            <ListRow icon="heart" tone="help" title="Need help now?" subtitle="Free support, any time" onPress={() => router.push('/need-help')} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  body: { paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.xl3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  greeting: { flexShrink: 1, fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 36, color: colors.text },
  greetingNarrow: { fontSize: 24, lineHeight: 32 },
  flex1: { flex: 1 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    minHeight: 48,
    borderRadius: radius['2xl'],
    backgroundColor: colors.primarySoft,
  },
  card: {
    gap: space.sm,
    padding: space.base,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  actions: { flexDirection: 'row', gap: 10 },
});
