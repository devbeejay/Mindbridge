import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountIcon } from '@/components/account/AccountIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, HeroBadge, InlineError, Note, Text } from '@/components/ui';
import { formatBytes, plural } from '@/features/account/format';
import { backToProfile } from '@/features/account/navigation';
import { saveExportFile } from '@/features/account/saveExportFile';
import { useAccountActions } from '@/features/account/useAccountActions';
import type { ExportSummary } from '@/services/account';
import { space, useTheme } from '@/theme';

const INCLUDED = [
  'Your mood check-ins and the details you added',
  'Your journal entries and weekly reflections',
  'Your reminder settings, trusted contact and safety plan',
  'Your privacy choices and when you made them',
];

type Phase =
  | { name: 'idle' }
  | { name: 'preparing' }
  | { name: 'done'; fileName: string; json: string; summary: ExportSummary }
  | { name: 'error' };

/**
 * Flow 8 / Export my data, with its progress and done states (done is missing
 * in Figma). PRD v1.2: export all data as JSON / PDF. JSON ships first; it
 * is built on the phone from what is saved there, so it works offline.
 */
export default function ExportScreen() {
  const t = useTheme();
  const { prepareExport } = useAccountActions();
  const [phase, setPhase] = useState<Phase>({ name: 'idle' });
  const [saveError, setSaveError] = useState('');

  const save = async (fileName: string, json: string) => {
    setSaveError('');
    try {
      const ok = await saveExportFile(fileName, json);
      if (!ok) setSaveError('This device can’t share files. Try exporting from another phone.');
    } catch {
      setSaveError("We couldn't save the file. Please try again.");
    }
  };

  const start = async () => {
    setPhase({ name: 'preparing' });
    try {
      const { json, fileName, summary } = await prepareExport();
      setPhase({ name: 'done', json, fileName, summary });
      await save(fileName, json);
    } catch {
      setPhase({ name: 'error' });
    }
  };

  if (phase.name === 'done') {
    const { summary, fileName, json } = phase;
    return (
      <OnboardingLayout
        onBack={backToProfile}
        gap={22}
        footer={
          <>
            <Button label="Back to Profile" onPress={backToProfile} />
            <Button variant="text" label="Save the file again" onPress={() => save(fileName, json)} style={styles.center} />
          </>
        }>
        <HeroBadge icon="checkGreen" badge="tint" />
        <ScreenTitle title="Your data is ready" subtitle="Choose where to keep the file. Only you can see it." />
        <Card gap={2}>
          <Text variant="labelStrong" color="pine">
            {fileName}
          </Text>
          <Text variant="caption" color="inkMuted">
            {formatBytes(summary.bytes)} · {plural(summary.checkIns, 'check-in')} · {plural(summary.journalEntries, 'journal entry', 'journal entries')}
          </Text>
        </Card>
        {saveError ? <InlineError message={saveError} /> : null}
        <Note icon="lock" tone="warning">
          This file is not locked with a password. Keep it somewhere private, and delete it from shared phones.
        </Note>
      </OnboardingLayout>
    );
  }

  const preparing = phase.name === 'preparing';
  return (
    <OnboardingLayout
      onBack={backToProfile}
      gap={22}
      footer={
        <Button
          label={phase.name === 'error' ? 'Try again' : 'Export my data'}
          loading={preparing}
          loadingLabel="Preparing your file…"
          onPress={start}
        />
      }>
      <HeroBadge icon={<AccountIcon name="download" color={t.colors.green700} size={32} />} badge="tint" />
      <ScreenTitle title="Export my data" subtitle="Get a copy of everything MindBridge keeps about you, as one file." />
      <Card gap={3}>
        <Text variant="labelStrong" color="pine">
          {"What's included"}
        </Text>
        {INCLUDED.map((line) => (
          <View key={line} style={styles.bullet}>
            <Text variant="caption" color="green700" aria-hidden>
              •
            </Text>
            <Text variant="caption" color="ink" style={styles.flex}>
              {line}
            </Text>
          </View>
        ))}
      </Card>
      {preparing ? (
        <Note icon="info" live>
          Gathering your check-ins and journal. This takes a few seconds.
        </Note>
      ) : phase.name === 'error' ? (
        <Note icon="alert" tone="danger" live>
          {"We couldn't make the file. Nothing was shared. Please try again."}
        </Note>
      ) : (
        <Note icon="info">It&apos;s a JSON file, a standard format other apps can open. You can export without internet.</Note>
      )}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
  bullet: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
});
