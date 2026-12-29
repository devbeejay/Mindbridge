import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { Overline, SubHeader } from '@/components/journal';
import { ContentColumn } from '@/components/layout';
import { Button, Card, Chip, FieldMessage, IconButton, Note, SelectGroup, Text, webFocusRing } from '@/components/ui';
import { wordCount } from '@/features/journal/format';
import { newEntryId, useJournal } from '@/features/journal/JournalContext';
import { nextPrompt, promptById, promptForDay, tagOptions } from '@/features/journal/prompts';
import { useIsOffline } from '@/features/sync/SyncContext';
import { useLayout } from '@/hooks/useLayout';
import type { JournalTag } from '@/services/journal';
import { useTheme } from '@/theme';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/journal');
}

/**
 * Figma Flow 3: Journal entry (347:939) and Journal entry · save failed (443:1207).
 * /journal/entry           new entry with today's prompt
 * /journal/entry?prompt=0  new entry, prompt hidden ("Write your first entry")
 * /journal/entry?promptId= new entry with a given prompt (weekly reflection)
 * /journal/entry?id=       edit a saved entry
 */
export default function JournalEntryScreen() {
  const t = useTheme();
  const layout = useLayout();
  const params = useLocalSearchParams<{ id?: string; prompt?: string; promptId?: string }>();
  const { entries, draft, saveDraft, saveEntry, unsaved, retryUnsaved } = useJournal();
  const offline = useIsOffline();

  const existing = params.id ? entries.find((e) => e.id === params.id) : undefined;
  // Pick up an unfinished new entry from last time (offline-first: nothing typed is lost).
  const restored = !params.id && draft && !entries.some((e) => e.id === draft.id) ? draft : null;
  const start = existing ?? restored;

  const [id] = useState(() => start?.id ?? newEntryId());
  const [body, setBody] = useState(start?.body ?? '');
  const [tags, setTags] = useState<JournalTag[]>(start?.tags ?? []);
  const [promptId, setPromptId] = useState<string | undefined>(
    start ? start.promptId : params.prompt === '0' ? undefined : (params.promptId ?? promptForDay().id),
  );
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prompt = promptById(promptId);

  // Keep a draft on the device while typing.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (existing) return; // Edits to a saved entry are only kept on Save.
    const timer = setTimeout(() => saveDraft({ id, body, tags, promptId }), 600);
    return () => clearTimeout(timer);
  }, [body, tags, promptId, id, existing, saveDraft]);

  const words = useMemo(() => wordCount(body), [body]);

  const onSave = async () => {
    if (!body.trim()) {
      setError('Write a few words first.');
      return;
    }
    setSaving(true);
    try {
      const { showSafetyCheckIn } = await saveEntry({ id, body, tags, promptId });
      // Safety check-in comes first; otherwise, with no connection, say where the entry is (Flow 6).
      if (showSafetyCheckIn) router.replace('/journal/check-in');
      else if (offline) router.replace('/sync/saved-offline');
      else leave();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const onRetry = async () => {
    setSaving(true);
    try {
      const result = await retryUnsaved();
      if (result?.showSafetyCheckIn) router.replace('/journal/check-in');
      else leave();
    } catch {
      // Still failing: stay on this screen. The background retry keeps going.
    } finally {
      setSaving(false);
    }
  };

  const title = existing ? 'Edit entry' : 'New entry';

  if (failed) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]}>
        <ScrollView contentContainerStyle={styles.grow}>
          <ContentColumn style={{ gap: 14, paddingTop: t.spacing[2], paddingBottom: t.spacing[4] }}>
            <View style={styles.failedHeader}>
              <IconButton icon="back" accessibilityLabel="Go back" onPress={leave} />
              <Text accessibilityRole="header" variant="title1" weight="bold">
                {title}
              </Text>
            </View>
            <Note icon="alert" tone="warning" live>
              Couldn&apos;t save yet. Your entry is kept on this phone and we&apos;ll keep trying.
            </Note>
            <Card padding={4} style={{ borderRadius: 20 }}>
              <Text>{(unsaved?.body ?? body).trim()}</Text>
            </Card>
            <Button label="Try saving again" loading={saving} loadingLabel="Saving…" onPress={onRetry} />
            <Button variant="secondary" label="Keep editing" onPress={() => setFailed(false)} />
          </ContentColumn>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: t.colors.surface }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled">
          <ContentColumn grow style={{ gap: 18, paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6], paddingBottom: t.spacing[4] }}>
            <SubHeader
              title={title}
              onBack={leave}
              right={<Button variant="text" label="Save" fullWidth={false} onPress={onSave} disabled={saving} />}
            />

            {restored && !existing && <Note icon="checkGreen" tone="success">We kept what you were writing.</Note>}

            {prompt ? (
              <View style={[styles.prompt, { backgroundColor: t.colors.greenSoft, gap: 10 }]}>
                <Overline color="green700">{promptId === 'reflection-helped' ? 'From your weekly reflection' : 'Today’s prompt'}</Overline>
                <Text variant="title3">{prompt.text}</Text>
                <Button
                  variant="neutral"
                  icon="refresh"
                  label="New prompt"
                  fullWidth={false}
                  onPress={() => setPromptId(nextPrompt(promptId).id)}
                  style={styles.start}
                />
              </View>
            ) : (
              <Button variant="text" icon="refresh" label="Show a prompt" fullWidth={false} onPress={() => setPromptId(promptForDay().id)} style={styles.start} />
            )}

            <View style={{ gap: t.spacing[2] }}>
              <Text variant="label">What is it about?</Text>
              <SelectGroup label="What is it about?" multiple layout="wrap">
                {tagOptions.map((o) => (
                  <Chip
                    key={o.value}
                    role="checkbox"
                    fill={false}
                    label={o.label}
                    selected={tags.includes(o.value)}
                    onPress={() => setTags((x) => (x.includes(o.value) ? x.filter((v) => v !== o.value) : [...x, o.value]))}
                  />
                ))}
              </SelectGroup>
            </View>

            <View
              style={[
                styles.field,
                {
                  borderColor: error ? t.colors.danger : focused ? t.colors.green700 : t.colors.borderStrong,
                  borderWidth: focused || error ? 2 : t.sizes.hairline,
                  padding: focused || error ? 15 : 16,
                },
              ]}>
              <TextInput
                aria-label={prompt ? `Journal entry. ${prompt.text}` : 'Journal entry'}
                value={body}
                onChangeText={(v) => {
                  setBody(v);
                  if (error) setError(null);
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="No one else will read this."
                placeholderTextColor={t.colors.inkMuted}
                multiline
                textAlignVertical="top"
                style={[styles.input, t.text.body, { color: t.colors.ink }]}
                {...webFocusRing}
              />
              <Text variant="caption" color="inkMuted" accessibilityLiveRegion="polite">
                {words === 1 ? '1 word' : `${words} words`}
              </Text>
            </View>
            {error && <FieldMessage message={error} />}

            <View style={styles.privacy}>
              <FlowIcon name="lock" color={t.colors.green700} size={16} />
              <Text variant="caption" color="inkMuted" style={styles.flex}>
                Private · saved on this phone. Works offline.
              </Text>
            </View>

            <View style={styles.flex} />
            <Button label="Save entry" loading={saving} loadingLabel="Saving…" onPress={onSave} />
          </ContentColumn>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  failedHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  prompt: { borderRadius: 20, padding: 18 },
  start: { alignSelf: 'flex-start' },
  field: { borderRadius: 16, minHeight: 190, gap: 12 },
  input: { flex: 1, minHeight: 120, padding: 0 },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
