import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PageTitle, ResultBadge, StepList, UpgradeLayout, contactSupport, leaveUpgrade } from '@/components/subscription/parts';
import { Button, Text } from '@/components/ui';
import { isPlanId, subscriptionState } from '@/features/subscription/subscriptionState';
import type { FailureReason } from '@/services/payments';
import type { PaymentMethodId } from '@/config/subscription';
import { useTheme } from '@/theme';

const copy: Record<Exclude<FailureReason, 'cancelled'>, { body: string; tips: string[] }> = {
  declined: {
    body: 'Your bank declined the card. No money was taken from you.',
    tips: ['Check your card number and expiry date', 'Try bank transfer or USSD instead', 'Ask your bank to allow online payments'],
  },
  insufficient_funds: {
    body: "There wasn't enough money on the card. No money was taken from you.",
    tips: ['Top up the account linked to the card', 'Try another card', 'Try bank transfer or USSD instead'],
  },
  network: {
    body: 'The connection dropped before the payment finished. No money was taken from you.',
    tips: ['Check your data or Wi-Fi', 'Try again in a moment', 'If money left your account, contact support before paying again'],
  },
  unknown: {
    body: 'Something went wrong on the payment side. No money was taken from you.',
    tips: ['Try again in a moment', 'Try another payment method', 'If money left your account, contact support before paying again'],
  },
};

/** Figma Flow 7: Payment failed (350:1099). */
export default function PaymentFailedScreen() {
  const t = useTheme();
  const params = useLocalSearchParams<{ reason?: string; plan?: string; method?: string }>();
  const reason = (params.reason && params.reason in copy ? params.reason : 'declined') as keyof typeof copy;
  const plan = isPlanId(params.plan) ? params.plan : 'plus-yearly';
  const method = (params.method ?? 'card') as PaymentMethodId;
  const { body, tips } = copy[reason];
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      const result = await subscriptionState.checkout({ planId: plan, method, withTrial: method === 'card' });
      if (result.status === 'succeeded') router.replace('/upgrade/success');
      else if (result.status === 'pending') router.replace('/upgrade/pending');
      else if (result.status === 'failed' && result.reason !== 'cancelled') router.setParams({ reason: result.reason });
    } catch {
      router.setParams({ reason: 'network' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <UpgradeLayout
      onNav={leaveUpgrade}
      footer={
        <>
          <Button label="Try again" size="lg" fullWidth loading={busy} loadingLabel="Trying again…" onPress={retry} />
          <Button variant="secondary" label="Use another method" fullWidth onPress={() => (router.canGoBack() ? router.back() : router.replace(`/upgrade/checkout?plan=${plan}`))} />
          <Button variant="text" label="Contact support" fullWidth onPress={() => contactSupport()} />
        </>
      }>
      <View style={{ gap: t.spacing[4], alignItems: 'center' }}>
        <ResultBadge tone="warning" icon="alertCircle" />
        <PageTitle center>Payment did not go through</PageTitle>
        <Text color="inkMuted" style={{ textAlign: 'center' }}>
          {body}
        </Text>
      </View>
      <StepList title="Things to try" items={tips} />
    </UpgradeLayout>
  );
}
