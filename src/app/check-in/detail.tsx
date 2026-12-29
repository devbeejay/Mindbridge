import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';

import { CheckInLayout } from '@/components/checkin';
import { Button, Chip, IconButton, SelectGroup, Text } from '@/components/ui';
import { useCheckIns } from '@/features/checkin/CheckInContext';
import { energyOptions, sleepOptions, topicOptions, workloadOptions } from '@/features/checkin/moods';
import { goHome } from '@/features/checkin/navigation';
import type { CheckInDetail, Topic } from '@/services/checkins';
import { colors, fontFamily, radius, space } from '@/theme';

/** Tapping the selected chip again clears it: every answer is optional. */
function toggle<T>(current: T | undefined, value: T) {
  return current === value ? undefined : value;
}

/** Figma: Flow 2 / Check-in 2 · Add detail (419:1053). */
export default function AddDetailScreen() {
  const { today, saveDetail } = useCheckIns();
  const [detail, setDetail] = useState<CheckInDetail>(() => today?.detail ?? {});
  const [saving, setSaving] = useState(false);
  if (!today) return <Redirect href="/" />;

  const set = (patch: Partial<CheckInDetail>) => setDetail((d) => ({ ...d, ...patch }));
  const topics = detail.topics ?? [];
  const toggleTopic = (t: Topic) =>
    set({ topics: topics.includes(t) ? topics.filter((x) => x !== t) : [...topics, t] });

  const onSave = async () => {
    setSaving(true);
    const note = detail.note?.trim();
    await saveDetail({ ...detail, note: note ? note : undefined, topics: topics.length ? topics : undefined });
    // Back to Today, with the confirmation popping up over it.
    goHome();
    router.push('/check-in/detail-saved');
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <CheckInLayout top={space.xs}>
        <View style={styles.header}>
          <IconButton icon="back" accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : goHome())} />
          <Text accessibilityRole="header" style={styles.title}>
            Add detail
          </Text>
        </View>
        <Text variant="body3" color="textMuted">
          All optional. About 20 seconds.
        </Text>

        <Text weight="semiBold">Energy</Text>
        <SelectGroup layout="wrap" label="Energy">
          {energyOptions.map((o) => (
            <Chip key={o.value} label={o.label} selected={detail.energy === o.value} onPress={() => set({ energy: toggle(detail.energy, o.value) })} />
          ))}
        </SelectGroup>

        <Text weight="semiBold">Sleep last night</Text>
        <SelectGroup layout="wrap" label="Sleep last night">
          {sleepOptions.map((o) => (
            <Chip key={o.value} label={o.label} selected={detail.sleep === o.value} onPress={() => set({ sleep: toggle(detail.sleep, o.value) })} />
          ))}
        </SelectGroup>

        <Text weight="semiBold">Workload today</Text>
        <SelectGroup layout="wrap" label="Workload today">
          {workloadOptions.map((o) => (
            <Chip
              key={o.value}
              label={o.label}
              selected={detail.workload === o.value}
              onPress={() => set({ workload: toggle(detail.workload, o.value) })}
            />
          ))}
        </SelectGroup>

        <Text weight="semiBold" nativeID="note-label">
          Anything on your mind?
        </Text>
        <TextInput
          accessibilityLabelledBy="note-label"
          aria-label="Anything on your mind?"
          value={detail.note ?? ''}
          onChangeText={(note) => set({ note })}
          placeholder="A few words are enough. Only you can see this."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
          textAlignVertical="top"
          style={styles.note}
        />
        <View style={styles.topics} accessibilityLabel="What is it about?">
          {topicOptions.map((o) => (
            <Chip key={o.value} role="checkbox" label={o.label} selected={topics.includes(o.value)} onPress={() => toggleTopic(o.value)} />
          ))}
        </View>

        <Button label="Save detail" loading={saving} onPress={onSave} />
      </CheckInLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48 },
  title: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: 30, color: colors.text },
  note: {
    minHeight: 88,
    padding: 14,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fontFamily.regular,
    fontSize: 16, // Figma: 15; raised to the 16sp floor.
    lineHeight: 22,
    color: colors.text,
  },
  topics: { flexDirection: 'row', gap: space.xs },
});
