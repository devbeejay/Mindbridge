import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodPicker } from '@/components/checkin';
import { TodayHero } from '@/components/home/hero';
import { Moments } from '@/components/home/moments';
import { CheckedInSummary, longDay, PromptCard, SectionTitle, WeekStrip } from '@/components/home/parts';
import { OfflineBanner, SyncFootnote } from '@/components/sync';
import { ContentColumn } from '@/components/layout';
import { Button, Card, GetHelpButton, ListRow, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { dayKey, greeting } from '@/features/checkin/dates';
import { isRoughMood } from '@/features/checkin/moods';
import { suggestedMoments } from '@/features/exercises/suggestion';
import { dayStatus, lastSevenDays } from '@/features/insights/compute';
import { useJournal } from '@/features/journal/JournalContext';
import { promptForDay } from '@/features/journal/prompts';
import type { MoodId } from '@/services/checkins';
import { fontFamily, scaleHeading, space, useTheme } from '@/theme';

/**
 * Today tab: the daily loop in one place. Based on Figma Flow 2 ("Home ·
 * one-tap check-in" 375:835, "Home · after check-in" 419:1174), reworked in
 * the 7 Dec 2026 design pass:
 * - Date above the greeting, so the screen answers "what day is it for me".
 * - One check-in card: the faces before, the mood summary after, and this
 *   week's strip under both (replaces the separate streak banner).
 * - Phones: greeting and check-in share one dark field that runs edge to edge
 *   (TodayHero); tablets and desktops keep the check-in as a dark card.
 * - Under it, today's journal prompt and two short exercises.
 * - Suggestions follow the mood: low and rough days lead with support; other
 *   days lead with today's journal prompt.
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

  const phone = layout.device === 'mobile';
  const focused = useIsFocused();

  // Leaving Today ends "change mood" mode.
  useFocusEffect(useCallback(() => () => setChangingMood(false), [setChangingMood]));

  const onSelect = async (mood: MoodId) => {
    const wasChanging = changingMood && !!today;
    await saveMood(mood);
    // Changing goes straight back to the summary, which shows the new mood.
    setChangingMood(false);
    if (isRoughMood(mood)) {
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

  // The one dark surface on the screen: the check-in is the main thing to do here.
  const checkInBody = (
    <>
      {showPicker && (
        <View style={{ gap: space.sm }}>
          <Text variant="title3" color="onPrimary" accessibilityRole="header">
            How are you feeling right now?
          </Text>
          <MoodPicker
            hint={changingMood ? 'Tap the one that fits now.' : undefined}
            featureScale={0.85}
            selected={changingMood ? (today?.mood ?? null) : null}
            onSelect={onSelect}
            compact={layout.width < 340}
            faceSize={faceSize}
            bare
            onDark
          />
          {today && (
            <Button variant="outlineOnDark" label="Keep it as it is" onPress={() => setChangingMood(false)} />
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
    </>
  );

  const checkInCard = (
    <Card variant="highlight" gap={4}>
      {checkInBody}
    </Card>
  );

  const moments = <Moments items={[...suggestedMoments]} onOpen={(id) => router.push(`/exercise/${id}`)} />;

  const suggestions = ready && (
    <View style={styles.section}>
      {hardDay ? (
        <>
          <SectionTitle sub="Go gently today. Pick whatever feels doable.">For a hard day</SectionTitle>
          <ListRow icon="heart" tone="help" title="Get help now" subtitle="Free support, any time" onPress={() => router.push('/need-help')} />
          {moments}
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
          <View style={styles.next}>
            <SectionTitle>Take a moment</SectionTitle>
          </View>
          {moments}
        </>
      )}
    </View>
  );

  // Date and Get help share the top row, so the greeting gets the full width and stays on one line.
  const header = (
    <View>
      <View style={styles.header}>
        <Text color={phone ? 'onDarkMuted' : 'inkMuted'} style={styles.headerText}>
          {longDay(new Date(), layout.width < 360)}
        </Text>
        <GetHelpButton />
      </View>
      <Text
        accessibilityRole="header"
        color={phone ? 'onPrimary' : 'ink'}
        style={[styles.greeting, { fontSize: greetingSize, lineHeight: Math.round(greetingSize * 1.28) }]}>
        {greeting()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safe, { backgroundColor: phone ? t.colors.pine800 : t.colors.surface }]}>
      <ScrollView style={{ backgroundColor: t.colors.surface }} contentContainerStyle={styles.scroll}>
        {phone ? (
          <TodayHero focused={focused}>
            {header}
            {ready ? <View style={{ gap: t.spacing[4] }}>{checkInBody}</View> : null}
          </TodayHero>
        ) : null}
        <ContentColumn
          size="wide"
          style={[
            styles.body,
            layout.device === 'mobile' ? { gap: space.lg, paddingTop: space.lg } : { gap: space.xl2, paddingTop: space.xl },
          ]}>
          {phone ? null : header}

          {/* Flow 6: offline banner (only while offline). */}
          <OfflineBanner />

          {split ? (
            // Desktop: check-in is the main column (about 60%), suggestions sit beside it.
            // Reading order stays the same as on phones: check-in first, then suggestions.
            <View style={[styles.split, { gap: layout.gutter }]}>
              <View style={styles.main}>{checkInCard}</View>
              <View style={styles.aside}>{suggestions}</View>
            </View>
          ) : (
            <>
              {phone ? null : checkInCard}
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
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  body: { paddingTop: space.xs, paddingBottom: space.xl3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  headerText: { flexShrink: 1 },
  greeting: { flexShrink: 1, fontFamily: fontFamily.bold },
  section: { gap: space.sm },
  next: { marginTop: space.sm },
  rule: { height: 1 },
  split: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 3, minWidth: 0 },
  aside: { flex: 2, minWidth: 0 },
});
