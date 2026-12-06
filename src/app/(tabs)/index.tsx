import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodFace, MoodPicker, StreakBanner } from '@/components/checkin';
import { FlowIcon } from '@/components/icons/FlowIcon';
import { Columns, ContentColumn } from '@/components/layout';
import { ListRow } from '@/components/onboarding';
import { Button, GetHelpButton, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { formatTime, greeting } from '@/features/checkin/dates';
import { isRoughMood, moodById } from '@/features/checkin/moods';
import type { MoodId } from '@/services/checkins';
import { colors, fontFamily, radius, scaleHeading, space } from '@/theme';

/**
 * Today tab. Figma Flow 2: "Home · one-tap check-in" (375:835) before today's
 * check-in, "Home · after check-in" (419:1174) once saved. Tapping Change
 * brings the faces back with today's mood selected and the "Saved at" toast.
 */
export default function TodayScreen() {
  const { ready, today, streak, saveMood, changingMood, setChangingMood } = useCheckIns();
  const layout = useLayout();
  // Split into two columns only when the content area can hold a 520+ check-in
  // column and a 340+ side column (about 1160 wide and up). Below that, small
  // desktops (1024) keep the tablet layout so the side cards don't get cramped.
  const contentWidth = layout.width - layout.navWidth - layout.margin * 2;
  const split = layout.device === 'desktop' && contentWidth >= 880;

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

  // Figma: 28 at 390 wide. Under 380, 24 so the Get help pill still fits beside it.
  // Tablets and desktops scale the heading up to keep it the clear first thing to read.
  const greetingSize = scaleHeading(layout.width < 380 ? 24 : 28, layout);
  const faceSize = layout.width < 340 ? 44 : layout.device === 'mobile' ? 52 : 60;

  const checkIn = (
    <View style={{ gap: showPicker ? space.base : 14 }}>
      {showPicker && (
        <>
          <Text color="textMuted">How are you feeling right now?</Text>
          <MoodPicker
            selected={changingMood ? (today?.mood ?? null) : null}
            onSelect={onSelect}
            compact={layout.width < 340}
            faceSize={faceSize}
          />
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
            {/* Side by side when there is room; stacked on the narrowest phones so labels never clip. */}
            <View style={[styles.actions, layout.compact && styles.actionsStacked]}>
              <Button
                variant="secondary"
                label="Change"
                accessibilityLabel="Change today's mood"
                onPress={() => setChangingMood(true)}
                style={!layout.compact && styles.flex1}
              />
              <Button
                variant="secondary"
                label={today.detail ? 'Edit detail' : 'Add detail'}
                onPress={() => router.push('/check-in/detail')}
                style={!layout.compact && styles.flex1}
              />
            </View>
          </View>
          {streak > 0 && <StreakBanner days={streak} />}
        </>
      )}
    </View>
  );

  const suggestions = ready && (
    <View style={styles.section}>
      <Text variant="body1" weight="semiBold" accessibilityRole="header">
        Suggested for you
      </Text>
      {/* One column on phones and in the desktop side column; two cards side by side otherwise. */}
      <Columns columns={{ mobile: 1, tablet: 2, desktop: split ? 1 : 2 }}>
        <ListRow
          icon="wind"
          title="Box breathing, 2 min"
          subtitle="A gentle option for right now"
          onPress={() => router.navigate('/breathe')}
        />
        <ListRow icon="heart" tone="help" title="Need help now?" subtitle="Free support, any time" onPress={() => router.push('/need-help')} />
      </Columns>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          size="wide"
          style={[
            styles.body,
            layout.device === 'mobile' ? { gap: space.base } : { gap: space.xl2, paddingTop: space.xl },
          ]}>
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              style={[styles.greeting, { fontSize: greetingSize, lineHeight: Math.round(greetingSize * 1.28) }]}>
              {greeting()}
            </Text>
            <GetHelpButton />
          </View>

          {split ? (
            // Wide desktop: check-in is the main column (about 60%), suggestions sit beside it.
            // Reading order stays the same as on phones: check-in first, then suggestions.
            <View style={[styles.split, { gap: layout.gutter }]}>
              <View style={styles.main}>{checkIn}</View>
              <View style={styles.aside}>{suggestions}</View>
            </View>
          ) : (
            <>
              {checkIn}
              {suggestions}
            </>
          )}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  body: { paddingTop: space.xs, paddingBottom: space.xl3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  greeting: { flexShrink: 1, fontFamily: fontFamily.bold, color: colors.text },
  section: { gap: 14 },
  split: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 3, minWidth: 0 },
  aside: { flex: 2, minWidth: 0 },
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
  actionsStacked: { flexDirection: 'column' },
});
