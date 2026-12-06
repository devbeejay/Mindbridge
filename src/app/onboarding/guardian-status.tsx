import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, HeroBadge, InlineError, ListRow, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useNow } from '@/features/onboarding/useNow';
import { formatCountdown } from '@/features/onboarding/flow';
import { maskEmail, maskPhone } from '@/services/auth';
import { guardianConsentService, isMockGuardianConsent, type GuardianRequestStatus } from '@/services/consent/guardianConsent';
import { colors, radius, space } from '@/theme';

const POLL_MS = 15_000;

const maskContact = (c: string) => (c.includes('@') ? maskEmail(c) : maskPhone(c));
const timeLabel = (ms: number) =>
  `Today, ${new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;

/**
 * Figma: Flow 1 / Waiting for consent (346:1120). Also shows the states the
 * gap check found missing: guardian declined and request expired.
 */
export default function GuardianStatusScreen() {
  const { guardianRequest: request, setGuardianRequest } = useOnboarding();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const now = useNow();

  const refresh = useCallback(async () => {
    if (!request) return;
    try {
      const r = await guardianConsentService.getStatus(request.id);
      if (r.status !== request.status) setGuardianRequest(r);
    } catch {
      // Keep the last known status; we try again on the next poll.
    }
  }, [request, setGuardianRequest]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      const t = setInterval(refresh, POLL_MS);
      return () => clearInterval(t);
    }, [refresh]),
  );

  useEffect(() => {
    if (request?.status === 'approved') router.replace('/onboarding/user-type');
  }, [request?.status]);

  if (!request) {
    return (
      <OnboardingLayout>
        <ScreenTitle title="No request yet" subtitle="Ask a parent or guardian to approve your account." />
        <Button label="Ask a parent or guardian" onPress={() => router.replace('/onboarding/guardian')} />
      </OnboardingLayout>
    );
  }

  const status: GuardianRequestStatus = request.status;
  const waitMs = request.resendAvailableAt - now;

  const resend = async () => {
    setBusy(true);
    setError('');
    try {
      setGuardianRequest(await guardianConsentService.resend(request.id));
    } catch {
      setError("We couldn't resend the request. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const changeContact = () => router.push('/onboarding/guardian');

  if (status === 'declined' || status === 'expired') {
    const declined = status === 'declined';
    return (
      <OnboardingLayout
        showBack={false}
        footer={
          <>
            {declined ? (
              <Button label="Ask someone else" onPress={changeContact} />
            ) : (
              <>
                <Button label="Send it again" loading={busy} disabled={busy} onPress={resend} />
                <Button label="Change contact" variant="soft" disabled={busy} onPress={changeContact} />
              </>
            )}
          </>
        }>
        <HeroBadge icon={declined ? 'info' : 'clock'} badge="tint" tone={declined ? 'warning' : 'brand'} />
        <ScreenTitle
          title={declined ? 'Your guardian said no for now' : 'The request expired'}
          subtitle={
            declined
              ? `${request.guardianName} didn't approve your account. That's okay. You can talk with them about it, or ask another parent or legal guardian.`
              : `${maskContact(request.contact)} didn't answer within 7 days. You can send the request again or ask someone else.`
          }
        />
        <ListRow
          icon="wind"
          title="Breathing and grounding"
          subtitle="Still free to use while you sort this out"
          onPress={() => router.push('/onboarding/limited-access')}
        />
        <ListRow
          tone="help"
          icon="heart"
          title="Need help now?"
          subtitle="Free support, any time"
          onPress={() => router.push('/need-help')}
        />
        {error ? <InlineError message={error} /> : null}
      </OnboardingLayout>
    );
  }

  const steps = [
    { title: 'Request sent', detail: timeLabel(request.sentAt), state: 'done' as const },
    { title: 'Guardian approves', detail: 'Waiting for them', state: 'current' as const },
    { title: 'Your space is ready', detail: 'Starts when they approve', state: 'todo' as const },
  ];

  return (
    <OnboardingLayout
      gap={22}
      footer={
        <>
          <Button
            label={waitMs > 0 ? `Resend request in ${formatCountdown(waitMs)}` : 'Resend request'}
            variant="secondary"
            loading={busy}
            disabled={busy || waitMs > 0}
            onPress={resend}
          />
          <Button label="Change contact" variant="soft" disabled={busy} onPress={changeContact} />
          <View style={{ height: space.xs }} />
          <Button
            label="Use breathing tools meanwhile"
            variant="secondary"
            onPress={() => router.push('/onboarding/limited-access')}
          />
          {isMockGuardianConsent && (
            // Mock only: move the request along without a backend. Gone once a real service is wired in.
            <View style={styles.devRow} accessibilityLabel="Preview controls">
              <Button label="Approve" variant="soft" fullWidth={false} style={styles.flex1} onPress={() => {
                guardianConsentService.__mockSetStatus(request.id, 'approved');
                refresh();
              }} />
              <Button label="Decline" variant="soft" fullWidth={false} style={styles.flex1} onPress={() => {
                guardianConsentService.__mockSetStatus(request.id, 'declined');
                refresh();
              }} />
              <Button label="Expire" variant="soft" fullWidth={false} style={styles.flex1} onPress={() => {
                guardianConsentService.__mockSetStatus(request.id, 'expired');
                refresh();
              }} />
            </View>
          )}
        </>
      }>
      <HeroBadge icon="clock" badge="tint" />
      <ScreenTitle
        title="Request sent"
        subtitle={`We messaged ${maskContact(request.contact)}. As soon as they approve, you are in.`}
      />
      <Card padding={4} gap={4}>
        {steps.map((s) => (
          <View key={s.title} style={styles.step}>
            <View
              style={[
                styles.stepDot,
                s.state === 'done' && styles.stepDone,
                s.state === 'current' && styles.stepCurrent,
                s.state === 'todo' && styles.stepTodo,
              ]}>
              {s.state === 'done' && <FlowIcon name="check" />}
            </View>
            <View style={styles.flex1}>
              <Text variant="label1" weight="semiBold" style={{ color: s.state === 'todo' ? colors.textMuted : colors.heading }}>
                {s.title}
              </Text>
              <Text variant="label3" color="textMuted">
                {s.detail}
              </Text>
            </View>
          </View>
        ))}
      </Card>
      {error ? <InlineError message={error} /> : null}
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepDot: { width: 28, height: 28, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepCurrent: { backgroundColor: colors.background, borderColor: colors.primary, borderStyle: 'dashed' },
  stepTodo: { backgroundColor: colors.background, borderColor: colors.border },
  devRow: { flexDirection: 'row', gap: space.xs },
});
