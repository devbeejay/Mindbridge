import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CrisisLayout } from '@/components/crisis';
import { Button, Card, Note, Text } from '@/components/ui';
import { SAFETY_PLAN_SECTIONS } from '@/features/crisis/copy';
import { planItemCount, useCrisis } from '@/features/crisis/useCrisis';
import { useTheme } from '@/theme';

/**
 * Offline safety plan: five steps after the Stanley-Brown Safety Planning
 * Intervention. Saved on the device as it is written; no network needed.
 * No Figma frame exists; this follows the Steady Ground cards and rows.
 *
 * DRAFT WORDING: clinical review required before launch (PRD v1.2 §8).
 */
export default function SafetyPlanScreen() {
  const t = useTheme();
  const { status, plan, retry } = useCrisis();
  const empty = planItemCount(plan) === 0;
  const edit = (id: string) => router.push({ pathname: '/crisis/safety-plan/[section]', params: { section: id } });

  return (
    <CrisisLayout title="My safety plan">
      <Text color="inkMuted">
        A plan you make while you feel steadier, for when things get hard. Go through it step by step, from the top.
      </Text>
      <Note icon="lock" tone="neutral">
        Saved on this phone only. Works without internet.
      </Note>
      {status === 'error' ? (
        <Note icon="alert" tone="danger" actionLabel="Try again" onPress={retry}>
          Couldn&apos;t open your saved plan.
        </Note>
      ) : null}
      {status === 'ready' && empty ? <Button label="Start with step 1" onPress={() => edit(SAFETY_PLAN_SECTIONS[0].id)} /> : null}

      {SAFETY_PLAN_SECTIONS.map((s) => {
        const items = plan[s.id];
        return (
          <Card key={s.id} gap={3}>
            <View style={{ gap: t.spacing[1] }}>
              <Text variant="caption" color="inkMuted">
                Step {s.step}
              </Text>
              <Text variant="labelStrong" accessibilityRole="header">
                {s.title}
              </Text>
            </View>
            {items.length ? (
              <View style={{ gap: t.spacing[2] }} accessibilityRole="list">
                {items.map((item, i) => (
                  <View key={`${i}-${item}`} style={[styles.item, { gap: t.spacing[2] }]} accessibilityRole="text">
                    <View style={[styles.dot, { backgroundColor: t.colors.green700 }]} />
                    <Text style={styles.flex}>{item}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text color="inkMuted">{s.prompt}</Text>
            )}
            <Button
              variant={items.length ? 'soft' : 'secondary'}
              label={items.length ? 'Edit' : 'Add'}
              accessibilityLabel={`${items.length ? 'Edit' : 'Add to'} step ${s.step}, ${s.title}`}
              onPress={() => edit(s.id)}
            />
          </Card>
        );
      })}

      <Text variant="caption" color="inkMuted">
        If you&apos;re in danger now, use Get help now to call 112 or a helpline.
      </Text>
      <Button variant="secondary" label="Get help now" onPress={() => router.push('/need-help')} />
    </CrisisLayout>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 8 },
  flex: { flex: 1 },
});
