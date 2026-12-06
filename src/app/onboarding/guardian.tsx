import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import {
  CheckboxRow,
  HeroBadge,
  InlineError,
  Note,
  OnboardingLayout,
  ScreenTitle,
  TextField,
} from '@/components/onboarding';
import { Button } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { guardianConsentService } from '@/services/consent/guardianConsent';
import { space } from '@/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s-]{10,}$/;

/**
 * Figma: Flow 1 / Guardian consent request (346:1063). Also used for
 * "Change contact" from the waiting screen.
 */
export default function GuardianRequestScreen() {
  const { guardianRequest, setGuardianRequest } = useOnboarding();
  const [name, setName] = useState(guardianRequest?.guardianName ?? '');
  const [contact, setContact] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const contactValid = EMAIL_RE.test(contact.trim()) || PHONE_RE.test(contact.trim());
  const canSend = name.trim().length > 1 && contactValid && confirmed && !busy;

  const send = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await guardianConsentService.sendRequest({ guardianName: name, contact });
      setGuardianRequest(r);
      router.replace('/onboarding/guardian-status');
    } catch {
      setError("We couldn't send the request. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingLayout footer={<Button label="Send consent request" loading={busy} disabled={!canSend} onPress={send} />}>
      <HeroBadge icon="shieldBadge" height={96} />
      <ScreenTitle
        title="Ask a parent or guardian"
        subtitle="We will send them a short message to approve your account. It takes them under a minute."
      />
      <View style={{ gap: 14 }}>
        <TextField
          label="Guardian's name"
          icon="user"
          placeholder="e.g. Ngozi Okafor"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          textContentType="name"
        />
        <TextField
          label="Guardian's email or phone"
          icon="mail"
          placeholder="name@example.com"
          value={contact}
          onChangeText={setContact}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          error={contact.length > 4 && !contactValid ? 'Enter an email address or a phone number with +234.' : undefined}
        />
      </View>
      <CheckboxRow
        checked={confirmed}
        onChange={setConfirmed}
        label="I confirm this person is my parent or legal guardian."
      />
      <Note icon="lock">They only approve your account. Your check-ins and journal stay private to you.</Note>
      {error ? <InlineError message={error} /> : null}
      <View style={{ height: space.xxs }} />
    </OnboardingLayout>
  );
}
