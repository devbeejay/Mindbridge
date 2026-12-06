import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PageTitle, UpgradeLayout } from '@/components/subscription/parts';
import { Button, Note, Text, TextField } from '@/components/ui';
import { subscriptionState } from '@/features/subscription/subscriptionState';
import { useTheme } from '@/theme';

/**
 * Student plan check ("Verify" on the paywall; not drawn in Figma). Placeholder
 * rule: the email must end in a school domain. A real check would send a code.
 */
export default function StudentVerifyScreen() {
  const t = useTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const verify = async () => {
    setBusy(true);
    const ok = await subscriptionState.verifyStudent(email);
    setBusy(false);
    if (ok) router.replace('/upgrade?plan=plus-student-monthly');
    else setError('Use your school email, for example name@unilag.edu.ng.');
  };

  return (
    <UpgradeLayout
      title="Student plan"
      nav="back"
      footer={<Button label="Verify" size="lg" fullWidth loading={busy} loadingLabel="Checking…" disabled={!email.trim()} onPress={verify} />}>
      <View style={{ gap: t.spacing[2] }}>
        <PageTitle>Half price for students</PageTitle>
        <Text color="inkMuted">Enter your school email to unlock the student plan.</Text>
      </View>
      <TextField
        label="School email"
        icon="mail"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setError(undefined);
        }}
        error={error}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        onSubmitEditing={verify}
      />
      <Note icon="lock" tone="brand">
        {"We only use it to check you're a student."}
      </Note>
    </UpgradeLayout>
  );
}
