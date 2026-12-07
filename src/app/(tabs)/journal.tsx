import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EntryCard, ReflectionCard, SkeletonCard, StatePanel } from '@/components/journal';
import { Columns, ContentColumn } from '@/components/layout';
import { Button, Chip, GetHelpButton, Note, SelectGroup, Text, useDelayedFlag } from '@/components/ui';
import { useJournal } from '@/features/journal/JournalContext';
import { useSubscriptionDemo } from '@/features/subscription/demo';
import { reflectionNote, useReflectionGate } from '@/features/subscription/reflectionGate';
import { tagLabel, tagOptions } from '@/features/journal/prompts';
import { useLayout } from '@/hooks/useLayout';
import { isPreviewBuild, setJournalDemo, type JournalDemo, type JournalTag } from '@/services/journal';
import { scaleHeading, useTheme } from '@/theme';

type Filter = 'all' | JournalTag;

/**
 * Journal tab. Figma Flow 3: Journal · empty (375:966), · loading (375:1070),
 * · load error (376:834) and Journal list (347:835).
 */
export default function JournalScreen() {
  const t = useTheme();
  const layout = useLayout();
  const { status, entries, reload, reflection, unsaved, retryUnsaved } = useJournal();
  const [filter, setFilter] = useState<Filter>('all');
  const showSkeleton = useDelayedFlag(status === 'loading', t.motion.spinnerDelay);

  // Preview builds: /journal?demo=sample|empty|loading|error|savefail shows each Figma state.
  const { demo } = useLocalSearchParams<{ demo?: JournalDemo }>();
  useEffect(() => {
    if (!isPreviewBuild || !demo) return;
    setJournalDemo(demo);
    if (demo !== 'savefail') reload();
  }, [demo, reload]);

  // Preview builds: add &plan=free|limit|active to show the free reflection limit or MindBridge+.
  const { plan } = useLocalSearchParams<{ plan?: string }>();
  useSubscriptionDemo(plan);
  const gate = useReflectionGate(reflection);
  const openReflection = () => router.push(gate.access === 'limit' ? '/upgrade/free-limit' : '/journal/reflection');

  // Only offer filters for topics the person has used.
  const usedTags = useMemo(() => tagOptions.filter((o) => entries.some((e) => e.tags.includes(o.value))), [entries]);
  // A topic filter falls back to All once no entry uses that topic.
  const active: Filter = filter !== 'all' && usedTags.some((o) => o.value === filter) ? filter : 'all';
  const shown = active === 'all' ? entries : entries.filter((e) => e.tags.includes(active));

  const newEntry = (withPrompt = true) => router.push(withPrompt ? '/journal/entry' : '/journal/entry?prompt=0');
  const titleSize = scaleHeading(layout.width < 380 ? 24 : 28, layout);
  const empty = status === 'ready' && entries.length === 0;

  let body: React.ReactNode = null;
  if (status === 'loading') {
    body = (
      <View accessible accessibilityLabel="Loading your journal" aria-busy style={{ gap: t.spacing[4] }}>
        {showSkeleton && [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </View>
    );
  } else if (status === 'error') {
    body = (
      <StatePanel
        icon="wifiOff"
        tone="warning"
        title="Couldn't load your journal"
        body="Your entries are still saved on this phone. Try again in a moment."
        primary={{ label: 'Try again', onPress: reload }}
        secondary={{ label: 'Write a new entry', onPress: () => newEntry() }}
      />
    );
  } else if (empty) {
    body = (
      <StatePanel
        icon="book"
        tone="brand"
        title="Start your journal"
        body="Write one line about today. Only you can read your entries."
        primary={{ label: 'Write your first entry', onPress: () => newEntry(false) }}
        secondary={{ label: 'Start with a prompt', onPress: () => newEntry(true) }}
      />
    );
  } else {
    body = (
      <>
        {usedTags.length > 0 && (
          <SelectGroup label="Show entries about" layout="wrap">
            {[{ value: 'all' as const, label: 'All' }, ...usedTags].map((o) => (
              <Chip key={o.value} label={o.label} fill={false} selected={active === o.value} onPress={() => setFilter(o.value)} />
            ))}
          </SelectGroup>
        )}
        {reflection && active === 'all' && (
          <ReflectionCard reflection={reflection} note={reflectionNote(gate)} onPress={openReflection} />
        )}
        {shown.length === 0 ? (
          <Text color="inkMuted">{`No entries tagged ${tagLabel[active as JournalTag]} yet. Add the tag when you write to see them here.`}</Text>
        ) : (
          <Columns columns={{ mobile: 1, desktop: 2 }} gap={t.spacing[4]}>
            {shown.map((e) => (
              <EntryCard key={e.id} entry={e} onPress={() => router.push(`/journal/entry?id=${e.id}`)} />
            ))}
          </Columns>
        )}
      </>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          size={layout.device === 'desktop' ? 'wide' : 'reading'}
          style={[styles.body, { gap: 18, paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6] }]}>
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              weight="bold"
              style={[styles.title, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.25) }]}>
              Journal
            </Text>
            {!empty && status !== 'error' && (
              <Button variant="soft" icon="plus" label="New entry" fullWidth={false} onPress={() => newEntry()} />
            )}
          </View>
          {unsaved && (
            <Note icon="alert" tone="warning" actionLabel="Try now" onPress={() => retryUnsaved().catch(() => {})} live>
              {"One entry hasn't saved yet. It's kept on this phone and we'll keep trying."}
            </Note>
          )}
          {body}
        </ContentColumn>
      </ScrollView>
      {/* Figma: floats bottom right, above the tab bar. */}
      <View style={[styles.help, { right: layout.margin, bottom: t.spacing[3] }]} pointerEvents="box-none">
        <GetHelpButton floating />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  // Room under the last card so the floating Get help never covers it.
  body: { paddingBottom: 96 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  title: { flexShrink: 1 },
  help: { position: 'absolute' },
});
