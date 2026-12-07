import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { CrisisIcon, CrisisLayout, IdeaPill, leave } from '@/components/crisis';
import { Button, IconButton, Note, ProgressDots, Text, TextField } from '@/components/ui';
import { helplineIdeas, SAFETY_PLAN_SECTIONS, sectionById } from '@/features/crisis/copy';
import { useCrisis } from '@/features/crisis/useCrisis';
import { useTheme } from '@/theme';

const MAX_ITEM = 200;

/**
 * One safety plan step: the question, what's already written (with remove),
 * a field to add more, and tap-to-add ideas. Every change is saved at once.
 */
export default function SafetyPlanSectionScreen() {
  const t = useTheme();
  const { section: id } = useLocalSearchParams<{ section: string }>();
  const section = sectionById(id);
  const { plan, savePlan } = useCrisis();
  const [draft, setDraft] = useState('');
  const [announce, setAnnounce] = useState('');
  if (!section) return <Redirect href="/crisis/safety-plan" />;

  const items = plan[section.id];
  const index = SAFETY_PLAN_SECTIONS.indexOf(section);
  const next = SAFETY_PLAN_SECTIONS[index + 1];
  const ideas = (section.id === 'professionals' ? helplineIdeas() : section.ideas).filter((i) => !items.includes(i));

  const say = (msg: string) => {
    setAnnounce(msg);
    if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(msg);
  };
  const setItems = (list: string[]) => savePlan({ ...plan, [section.id]: list });
  const add = (text: string) => {
    const value = text.trim().slice(0, MAX_ITEM);
    if (!value || items.includes(value)) return;
    setItems([...items, value]);
    say(`Added: ${value}`);
  };
  const remove = (value: string) => {
    setItems(items.filter((i) => i !== value));
    say(`Removed: ${value}`);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <CrisisLayout title={section.title} fallback="/crisis/safety-plan">
        <View style={{ gap: t.spacing[2] }}>
          <ProgressDots count={SAFETY_PLAN_SECTIONS.length} index={index} />
          <Text variant="caption" color="inkMuted">
            Step {section.step} of {SAFETY_PLAN_SECTIONS.length}
          </Text>
        </View>
        <Text>{section.prompt}</Text>

        {items.length ? (
          <View style={{ gap: t.spacing[2] }}>
            {items.map((item) => (
              <View
                key={item}
                style={[
                  styles.item,
                  { gap: t.spacing[2], paddingLeft: t.spacing[3], borderRadius: t.radii.md, borderColor: t.colors.border, backgroundColor: t.colors.surface },
                ]}>
                <Text style={styles.flex}>{item}</Text>
                <IconButton
                  variant="ghost"
                  icon={<CrisisIcon name="trash" color={t.colors.inkMuted} size={20} />}
                  accessibilityLabel={`Remove ${item}`}
                  onPress={() => remove(item)}
                />
              </View>
            ))}
          </View>
        ) : null}

        <TextField label={section.fieldLabel} value={draft} onChangeText={setDraft} maxLength={MAX_ITEM} returnKeyType="done" onSubmitEditing={() => { add(draft); setDraft(''); }} />
        <Button
          variant="secondary"
          icon={<CrisisIcon name="plus" color={t.colors.green700} size={20} />}
          label="Add"
          disabled={!draft.trim()}
          onPress={() => {
            add(draft);
            setDraft('');
          }}
        />

        {ideas.length ? (
          <View style={{ gap: t.spacing[2] }}>
            <Text variant="label" color="inkMuted">
              Ideas. Tap to add
            </Text>
            <View style={[styles.wrap, { gap: t.spacing[2] }]}>
              {ideas.map((idea) => (
                <IdeaPill key={idea} label={idea} onPress={() => add(idea)} />
              ))}
            </View>
          </View>
        ) : null}

        {/* Spoken confirmation for adds and removes. */}
        <Text aria-live="polite" style={styles.srOnly}>
          {announce}
        </Text>

        <Note icon="checkGreen" tone="success">
          Saved on this phone as you go.
        </Note>
        {next ? (
          <Button label={`Next: ${next.title}`} onPress={() => router.replace({ pathname: '/crisis/safety-plan/[section]', params: { section: next.id } })} />
        ) : (
          <Button label="Done" onPress={() => leave('/crisis/safety-plan')} />
        )}
        <Button variant="text" label="Back to my plan" onPress={() => leave('/crisis/safety-plan')} />
      </CrisisLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  item: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, minHeight: 56 },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
