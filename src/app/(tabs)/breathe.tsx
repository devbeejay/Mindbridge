import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseCard } from '@/components/exercises/parts';
import { Columns, ContentColumn } from '@/components/layout';
import { GetHelpButton, Note, Text } from '@/components/ui';
import { exercises, librarySections } from '@/features/exercises/content';
import { useLayout } from '@/hooks/useLayout';
import { isPreviewBuild } from '@/services/journal';
import { scaleHeading, useTheme } from '@/theme';

/** Figma Flow 4: Exercises library (348:835). */
export default function BreatheScreen() {
  const t = useTheme();
  const layout = useLayout();
  const titleSize = scaleHeading(layout.width < 380 ? 24 : 28, layout);
  const drafts = exercises.some((e) => e.review === 'draft');

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          size={layout.device === 'desktop' ? 'wide' : 'reading'}
          style={[styles.body, { gap: t.spacing[6], paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6] }]}>
          <View style={{ gap: t.spacing[2] }}>
            <Text
              accessibilityRole="header"
              weight="bold"
              style={{ fontSize: titleSize, lineHeight: Math.round(titleSize * 1.25) }}>
              Breathe
            </Text>
            <Text color="inkMuted">Short, calming exercises. They all work offline.</Text>
          </View>

          {isPreviewBuild && drafts && (
            <Note icon="info" tone="warning">
              Preview: exercise scripts are drafts until a clinical psychologist reviews them.
            </Note>
          )}

          {librarySections.map((section) => {
            const items = exercises.filter((e) => e.category === section.category);
            if (items.length === 0) return null;
            return (
              <View key={section.category} style={{ gap: t.spacing[3] }}>
                <Text variant="title3" accessibilityRole="header">
                  {section.title}
                </Text>
                <Columns columns={{ mobile: 1, desktop: 2 }} gap={t.spacing[3]}>
                  {items.map((e) => (
                    <ExerciseCard key={e.id} exercise={e} onPress={() => router.push(`/exercise/${e.id}`)} />
                  ))}
                </Columns>
              </View>
            );
          })}
        </ContentColumn>
      </ScrollView>
      <View style={[styles.help, { right: layout.margin, bottom: t.spacing[3] }]} pointerEvents="box-none">
        <GetHelpButton floating />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  body: { paddingBottom: 96 },
  help: { position: 'absolute' },
});
