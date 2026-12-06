import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { DetailRows, MockControls, PageTitle, ResultBadge, UpgradeLayout, contactSupport, exitUpgrade, leaveUpgrade } from '@/components/subscription/parts';
import { Button, Note, Tag, Text } from '@/components/ui';
import { mockProvider, useSubscriptionDemo } from '@/features/subscription/demo';
import { formatCountdown, formatNaira, planById, spokenCountdown, spokenNaira } from '@/features/subscription/format';
import { subscriptionState, useSubscription } from '@/features/subscription/subscriptionState';
import type { MockOutcomes } from '@/services/payments';
import { useTheme } from '@/theme';

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/**
 * Figma Flow 7: Payment pending (bank transfer / USSD) (443:1179), plus the
 * expired state when the reference runs out before the money arrives.
 */
export default function PaymentPendingScreen() {
  const t = useTheme();
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  useSubscriptionDemo(demo);
  const { pending, loaded } = useSubscription();
  const now = useNow(1000);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [transfer, setTransfer] = useState<MockOutcomes['transfer'] | null>(mockProvider?.outcomes.transfer ?? null);

  if (!loaded) return null;
  // While checking, a confirmed payment clears `pending` just before we move to success.
  if (!pending) return checking ? null : <Redirect href="/upgrade" />;

  const left = new Date(pending.expiresAt).getTime() - now;
  const expired = left <= 0;
  const plan = planById(pending.planId);
  const amount = formatNaira(pending.amountKobo);

  const check = async () => {
    setChecking(true);
    setMessage(null);
    try {
      const result = await subscriptionState.checkPending();
      if (result.status === 'succeeded') router.replace('/upgrade/success');
      else if (result.status === 'pending') setMessage("We haven't received it yet. Transfers can take a few minutes, so you can leave this screen.");
      else if (result.status === 'failed') setMessage("We couldn't check just now. Check your connection and try again.");
      // 'expired' re-renders into the expired state below.
    } catch {
      setMessage("We couldn't check just now. Check your connection and try again.");
    } finally {
      setChecking(false);
    }
  };

  const startAgain = async () => {
    await subscriptionState.clearPending();
    router.replace(`/upgrade/checkout?plan=${plan.id}`);
  };

  if (expired) {
    return (
      <UpgradeLayout
        onNav={leaveUpgrade}
        footer={
          <>
            <Button label="Start a new payment" size="lg" fullWidth onPress={startAgain} />
            <Button variant="secondary" label="Contact support" fullWidth onPress={() => contactSupport(pending.reference)} />
          </>
        }>
        <View style={{ gap: t.spacing[4], alignItems: 'center' }}>
          <ResultBadge tone="warning" icon="alertCircle" />
          <PageTitle center>This payment has expired</PageTitle>
          <Text color="inkMuted" style={{ textAlign: 'center' }}>
            {`The ${pending.method === 'ussd' ? 'USSD code' : 'account number'} was only open for a short time and we didn't receive the money before it closed.`}
          </Text>
        </View>
        <DetailRows
          rows={[
            { label: 'Amount', value: amount, spoken: spokenNaira(pending.amountKobo) },
            { label: 'Reference', value: pending.reference },
          ]}
        />
        <Note icon="info" tone="brand">
          {`If you already sent money, don't pay again. Contact support with reference ${pending.reference} and we'll match it to your account.`}
        </Note>
      </UpgradeLayout>
    );
  }

  const payTo =
    pending.method === 'bank_transfer' && pending.bankAccount
      ? [
          { label: 'Bank', value: pending.bankAccount.bankName },
          { label: 'Account number', value: pending.bankAccount.accountNumber, spoken: pending.bankAccount.accountNumber.split('').join(' ') },
          { label: 'Account name', value: pending.bankAccount.accountName },
        ]
      : pending.ussdCode
        ? [{ label: 'Dial', value: pending.ussdCode, spoken: pending.ussdCode.split('').join(' ') }]
        : [];

  return (
    <UpgradeLayout
      nav="back"
      onNav={leaveUpgrade}
      footer={
        <>
          {message && (
            <Note icon="clock" tone="neutral" live>
              {message}
            </Note>
          )}
          <Button
            label={pending.method === 'ussd' ? "I've dialled the code" : "I've made the transfer"}
            size="lg"
            fullWidth
            loading={checking}
            loadingLabel="Checking…"
            onPress={check}
          />
          <Button variant="secondary" label="Leave and come back later" fullWidth onPress={exitUpgrade} />
        </>
      }>
      <View style={{ gap: t.spacing[3] }}>
        <PageTitle>Waiting for your payment</PageTitle>
        <Tag tone="warning" icon="clock" label="Pending confirmation" />
      </View>
      <DetailRows
        rows={[
          { label: 'Amount', value: amount, spoken: spokenNaira(pending.amountKobo), strong: true },
          ...payTo,
          { label: 'Reference', value: pending.reference },
          { label: 'Expires in', value: formatCountdown(left), spoken: spokenCountdown(left) },
        ]}
      />
      <Text color="inkMuted">
        {`Bank transfers and USSD can take a few minutes to confirm. You can leave this screen. We'll unlock MindBridge+ ${plan.name.toLowerCase()} as soon as it arrives.`}
      </Text>
      {transfer && (
        <MockControls
          label="When you check"
          value={transfer}
          options={[
            { value: 'confirmOnCheck', label: 'Money arrives' },
            { value: 'neverArrives', label: 'Not yet' },
          ]}
          onChange={(v) => {
            mockProvider?.setOutcomes({ transfer: v });
            setTransfer(v);
          }}
        />
      )}
    </UpgradeLayout>
  );
}
