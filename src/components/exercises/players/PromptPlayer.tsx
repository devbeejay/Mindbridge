import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { Button, GetHelpButton, Text, webFocusRing } from '@/components/ui';
import type { Exercise } from '@/features/exercises/types';
import { usePlayerSession } from '@/features/exercises/usePlayerSession';
import { useTheme } from '@/theme';

import { ExerciseIcon } from '../ExerciseIcon';
import { PlayerHeader, SegmentBar } from '../parts';

/**
 * Figma Flow 4: Grounding 5-4-3-2-1 (348:1009). One question per step with
 * answer fields; works for CBT prompts too. Answers are never saved.
 * Left out vs Figma: the mic ("Type or tap the mic"), as in the journal.
 */
export function PromptPlayer({ exercise }: { exercise: Exercise }) {
  const t = useTheme();
  const c = t.colors;
  const { runner, requestClose, dialog } = usePlayerSession(exercise, { autoStart: true });
  const step = runner.segment.step;
  const stepIndex = runner.segment.stepIndex;
  const count = step.prompt?.count ?? 0;
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const values = answers[step.id] ?? Array.from({ length: count }, () => '');
  const setValue = (i: number, v: string) =>
    setAnswers((a) => ({ ...a, [step.id]: values.map((x, j) => (j === i ? v : x)) }));
  const firstEmpty = values.findIndex((v) => !v.trim());
  const last = stepIndex === exercise.steps.length - 1;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.surface }]} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <ContentColumn grow style={{ gap: t.spacing[4], paddingBottom: t.spacing[4] }}>
            <PlayerHeader title={exercise.title} onClose={requestClose} right={<GetHelpButton />} />
            <SegmentBar count={exercise.steps.length} done={stepIndex + 1} label={`Step ${stepIndex + 1} of ${exercise.steps.length}`} />

            <View style={[styles.titleRow, { gap: t.spacing[4] }]}>
              {count > 0 && (
                <View style={[styles.number, { backgroundColor: c.green700 }]} aria-hidden>
                  <Text variant="display" style={{ color: c.onPrimary }}>
                    {String(count)}
                  </Text>
                </View>
              )}
              <View style={styles.flex}>
                {step.label && (
                  <Text variant="caption" weight="semiBold" style={{ color: c.green700, letterSpacing: 0.4 }}>
                    {step.label.toUpperCase()}
                  </Text>
                )}
                <Text variant="title1" accessibilityRole="header" key={step.id}>
                  {step.title}
                </Text>
              </View>
            </View>
            {step.body && <Text color="inkMuted">{step.body}</Text>}

            {count > 0 && (
              <View style={{ gap: t.spacing[3] }}>
                {values.map((v, i) => (
                  <AnswerRow
                    key={`${step.id}-${i}`}
                    index={i}
                    value={v}
                    active={i === firstEmpty}
                    label={`${step.prompt?.fieldLabel ?? 'Answer'}, ${i + 1} of ${count}`}
                    placeholder={i === firstEmpty ? (step.prompt?.placeholder ?? '') : 'Next one'}
                    onChange={(x) => setValue(i, x)}
                  />
                ))}
              </View>
            )}
          </ContentColumn>
        </ScrollView>
        <ContentColumn style={{ gap: t.spacing[1], paddingVertical: t.spacing[3] }}>
          <Button size="lg" label={step.nextLabel ?? (last ? 'Finish' : 'Next')} onPress={runner.next} />
          {!last && <Button variant="text" fullWidth label="Skip this step" onPress={runner.next} />}
        </ContentColumn>
      </KeyboardAvoidingView>
      {dialog}
    </SafeAreaView>
  );
}

function AnswerRow({
  index,
  value,
  active,
  label,
  placeholder,
  onChange,
}: {
  index: number;
  value: string;
  active: boolean;
  label: string;
  placeholder: string;
  onChange: (v: string) => void;
}) {
  const t = useTheme();
  const c = t.colors;
  const [focused, setFocused] = useState(false);
  const filled = value.trim().length > 0;
  const borderColor = focused || active ? c.green700 : filled ? c.green100 : c.borderStrong;
  return (
    <View
      style={[
        styles.answer,
        {
          borderRadius: t.radii.lg,
          borderWidth: focused || active ? 2 : t.sizes.hairline,
          borderStyle: filled || focused || active ? 'solid' : 'dashed',
          borderColor,
          backgroundColor: filled ? c.greenSoft : c.surface,
          gap: t.spacing[3],
          paddingHorizontal: t.spacing[4],
        },
      ]}>
      {filled ? (
        <View style={[styles.index, { backgroundColor: c.green700, borderWidth: 0 }]}>
          <ExerciseIcon name="check" color={c.onPrimary} size={14} />
        </View>
      ) : (
        <View style={[styles.index, { borderColor: c.borderStrong }]}>
          <Text variant="caption" color="inkMuted" style={styles.indexText}>
            {String(index + 1)}
          </Text>
        </View>
      )}
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.inkMuted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="next"
        style={[t.text.body, styles.input, { color: c.ink }]}
        {...webFocusRing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  number: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  answer: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  index: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  indexText: { lineHeight: 20 },
  input: { flex: 1, minHeight: 48, paddingVertical: 12, outlineStyle: 'none' } as object,
});
