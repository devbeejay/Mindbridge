import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { Overline, SubHeader } from '@/components/journal';
import { ContentColumn } from '@/components/layout';
import { Button, Card, Checkbox, Note, Text } from '@/components/ui';
import { rangeLabel } from '@/features/journal/format';
import { useJournal } from '@/features/journal/JournalContext';
import { useReflectionGate } from '@/features/subscription/reflectionGate';
import { useLayout } from '@/hooks/useLayout';
import type { WeeklyReflection } from '@/services/reflection';
import { scaleHeading, useTheme } from '@/theme';

/**
 * Privacy line under the reflection. Figma says "made on your device", but
 * on-device vs Claude API is still open (PRD v1.2 section 10), so the copy
 * follows how this reflection was actually made.
 */
function sourceNote(source: WeeklyReflection['source']) {
  switch (source) {
    case 'on-device-model':
      return 'This reflection was made on your device from your own entries.';
    case 'cloud-model':
      return 'This reflection was made from your own entries.'; // Final wording to match the consent copy.
    default:
      return 'This reflection is a simple summary of your own entries and check-ins.';
  }
}

/** Figma Flow 3: Weekly reflection (347:997). */
export default function WeeklyReflectionScreen() {
  const t = useTheme();
  const layout = useLayout();
  const { reflection, reflectionDone, toggleSuggestion } = useJournal();
  // Free tier: each new reflection uses one of the weekly free reflections.
  const gate = useReflectionGate(reflection);
  const { access, key, record } = gate;
  useEffect(() => {
    if (access === 'open') record();
    // Count once per reflection, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access, key]);

  if (!reflection) return <Redirect href="/journal" />;
  if (access === 'limit') return <Redirect href="/upgrade/free-limit" />;
  if (access === 'loading') return <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]} />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/journal'));
  const headline = scaleHeading(24, layout);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.grow}>
        <ContentColumn grow style={{ gap: 18, paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6], paddingBottom: t.spacing[4] }}>
          <SubHeader title="Weekly reflection" onBack={back} />

          <View style={[styles.hero, { backgroundColor: t.colors.green700, gap: 10 }]}>
            <View style={styles.row}>
              <FlowIcon name="sparkles" color={t.colors.mint} />
              <Overline color="mint">{rangeLabel(reflection.from, reflection.to)}</Overline>
            </View>
            <Text weight="semiBold" style={{ color: t.colors.onPrimary, fontSize: headline, lineHeight: Math.round(headline * 1.2) }}>
              {reflection.headline}
            </Text>
            {reflection.themes.length > 0 && (
              <View style={[styles.row, styles.wrap]} accessible accessibilityLabel={`Themes: ${reflection.themes.join(', ')}`}>
                {reflection.themes.map((th) => (
                  <View key={th} style={[styles.theme, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
                    <Text variant="label" style={{ color: t.colors.onPrimary }}>
                      {th}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={{ gap: t.spacing[2] }}>
            <Text variant="labelStrong" accessibilityRole="header">
              What I noticed
            </Text>
            <Text color="inkMuted">{reflection.noticed}</Text>
          </View>

          <View style={{ gap: 10 }}>
            <Text variant="labelStrong" accessibilityRole="header">
              Try this week
            </Text>
            {reflection.suggestions.map((s) => (
              <Card key={s.id} padding={3}>
                <Checkbox label={s.text} checked={reflectionDone.includes(s.id)} onChange={() => toggleSuggestion(s.id)} />
              </Card>
            ))}
          </View>

          <Note icon="lock" tone="brand">
            {sourceNote(reflection.source)}
          </Note>

          <View style={styles.flex} />
          <Button label="Write about it" onPress={() => router.push(`/journal/entry?promptId=${reflection.promptId}`)} />
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  hero: { borderRadius: 24, padding: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexWrap: 'wrap' },
  theme: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});
