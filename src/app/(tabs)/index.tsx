import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodPicker } from '@/components/checkin';
import { CheckedInSummary, longDay, PromptCard, SectionTitle, WeekStrip } from '@/components/home/parts';
import { OfflineBanner, SyncFootnote } from '@/components/sync';
import { ContentColumn } from '@/components/layout';
import { Card, GetHelpButton, ListRow, Note, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { dayKey, formatTime, greeting } from '@/features/checkin/dates';
import { isRoughMood } from '@/features/checkin/moods';
import { suggestedBreathing } from '@/features/exercises/suggestion';
import { dayStatus, lastSevenDays } from '@/features/insights/compute';
import { useJournal } from '@/features/journal/JournalContext';
import { promptForDay } from '@/features/journal/prompts';
import type { MoodId } from '@/services/checkins';
import { colors, fontFamily, scaleHeading, space, useTheme } from '@/theme';

/**
 * Today tab: the daily loop in one place. Based on Figma Flow 2 ("Home ·
 * one-tap check-in" 375:835, "Home · after check-in" 419:1174), reworked in
 * the 7 Dec 2026 design pass:
 * - Date above the greeting, so the screen answers "what day is it for me".
 * - One check-in card: the faces before, the mood summary after, and this
 *   week's strip under both (replaces the separate streak banner).
 * - Suggestions follow the mood: low and rough days lead with support; other
 *   days offer today's journal prompt and a breathing exercise.
 * - The Get help pill stays in the header on every day; the Get help row only
 *   appears on hard days, so it isn't repeated twice on good ones.
 */
export default function TodayScreen() {
  const { ready, today, streak, checkIns, saveMood, changingMood, setChangingMood } = useCheckIns();
  const { entries } = useJournal();
  const layout = useLayout();
  const t = useTheme();
  // Desktop (1280 and up): check-in and suggestions side by side.
  const split = layout.device === 'desktop';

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
  const todayKey = dayKey();
  const moodByDay = new Map(checkIns.map((c) => [c.day, c.mood]));
  const days = new Set(moodByDay.keys());
  const firstDay = checkIns.reduce<string | null>((m, c) => (!m || c.day < m ? c.day : m), null);
  const week = lastSevenDays(todayKey).map((day) => ({ day, status: dayStatus(day, days, firstDay, todayKey), mood: moodByDay.get(day) }));
  const wroteToday = entries.some((e) => dayKey(new Date(e.createdAt)) === todayKey);
  // Low and rough days lead with support; other days with the journal prompt.
  const hardDay = !!today && (today.mood === 'low' || today.mood === 'rough');
  const prompt = promptForDay();

  // Figma: 28 at 390 wide. Under 380, 24 so the Get help pill still fits beside it.
  // Tablets and desktops scale the heading up to keep it the clear first thing to read.
  const greetingSize = scaleHeading(layout.width < 380 ? 24 : 28, layout);
  const faceSize = layout.width < 340 ? 44 : layout.device === 'mobile' ? 52 : 60;

  const checkIn = (
    // The one dark (highlight) card on the screen: the check-in is the main thing to do here.
    <Card variant="highlight" gap={4}>
      {showPicker && (
        <View style={{ gap: space.sm }}>
          <Text variant="title3" color="onPrimary" accessibilityRole="header">
            How are you feeling right now?
          </Text>
          <MoodPicker
            selected={changingMood ? (today?.mood ?? null) : null}
            onSelect={onSelect}
            compact={layout.width < 340}
            faceSize={faceSize}
            bare
            onDark
          />
          {today && (
            <Note icon="checkGreen" tone="success" actionLabel="Add detail" onPress={() => router.push('/check-in/detail')}>
              {`Saved at ${formatTime(today.updatedAt)}`}
            </Note>
          )}
        </View>
      )}

      {ready && today && !changingMood && (
        <CheckedInSummary
          checkIn={today}
          onChange={() => setChangingMood(true)}
          onDetail={() => router.push('/check-in/detail')}
          onDark
        />
      )}

      {ready && checkIns.length > 0 && (
        <>
          <View style={[styles.rule, { backgroundColor: t.colors.pineRaised }]} />
          <WeekStrip
            week={week}
            streak={streak}
            checkedInToday={!!today}
            onPress={() => router.push('/insights/streak')}
            onDark
          />
        </>
      )}
    </Card>
  );

  const breathing = (
    <ListRow
      icon="wind"
      tone="calm"
      title={suggestedBreathing.title}
      subtitle="A gentle reset for right now"
      onPress={() => router.push(`/exercise/${suggestedBreathing.id}`)}
    />
  );

  const suggestions = ready && (
    <View style={styles.section}>
      {hardDay ? (
        <>
          <SectionTitle sub="Go gently today. Pick whatever feels doable.">For a hard day</SectionTitle>
          <ListRow icon="heart" tone="help" title="Get help now" subtitle="Free support, any time" onPress={() => router.push('/need-help')} />
          {breathing}
          <ListRow
            icon="book"
            tone="fresh"
            title="Write it out"
            subtitle="Private, just for you"
            onPress={() => router.push('/journal/entry?prompt=0')}
          />
        </>
      ) : (
        <>
          <SectionTitle>For you today</SectionTitle>
          {wroteToday ? (
            <ListRow icon="book" tone="fresh" title="You wrote today" subtitle="Read it, or add another entry" onPress={() => router.navigate('/journal')} />
          ) : (
            <PromptCard prompt={prompt.text} onWrite={() => router.push(`/journal/entry?promptId=${prompt.id}`)} />
          )}
          {breathing}
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          size="wide"
          style={[
            styles.body,
            layout.device === 'mobile' ? { gap: space.lg } : { gap: space.xl2, paddingTop: space.xl },
          ]}>
          {/* Date and Get help share the top row, so the greeting gets the full width and stays on one line. */}
          <View>
            <View style={styles.header}>
              <Text color="inkMuted" style={styles.headerText}>
                {longDay(new Date(), layout.width < 360)}
              </Text>
              <GetHelpButton />
            </View>
            <Text
              accessibilityRole="header"
              style={[styles.greeting, { fontSize: greetingSize, lineHeight: Math.round(greetingSize * 1.28) }]}>
              {greeting()}
            </Text>
          </View>

          {/* Flow 6: offline banner (only while offline). */}
          <OfflineBanner />

          {split ? (
            // Desktop: check-in is the main column (about 60%), suggestions sit beside it.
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

          {/* Flow 6: "Last synced 12 min ago · 2 items waiting" when something is waiting. */}
          <SyncFootnote />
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
  headerText: { flexShrink: 1 },
  greeting: { flexShrink: 1, fontFamily: fontFamily.bold, color: colors.text },
  section: { gap: space.sm },
  rule: { height: 1 },
  split: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 3, minWidth: 0 },
  aside: { flex: 2, minWidth: 0 },
});
