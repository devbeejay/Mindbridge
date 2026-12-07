import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DetailRows, PageTitle, UpgradeLayout } from '@/components/subscription/parts';
import { Button, Card, Note, Tag, Text } from '@/components/ui';
import { useSubscriptionDemo } from '@/features/subscription/demo';
import { formatDate, formatNaira, planById, slashInterval, spokenNaira } from '@/features/subscription/format';
import { subscriptionState, useSubscription } from '@/features/subscription/subscriptionState';
import { useTheme } from '@/theme';

const methodLabel = { card: 'Card', bank_transfer: 'Bank transfer', ussd: 'USSD', mobile_money: 'Mobile money' } as const;

/**
 * Manage subscription (PRD v1.2, new in Phase 1; not drawn in Figma). Shows
 * the plan, cancels or turns renewal back on, changes plan and restores.
 */
export default function ManageSubscriptionScreen() {
  const t = useTheme();
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  useSubscriptionDemo(demo);
  const { subscription, entitlements, pending, loaded } = useSubscription();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loaded) return null;
  if (!subscription || entitlements.tier !== 'plus') return <Redirect href="/upgrade" />;

  const plan = planById(subscription.planId);
  const until = formatDate(subscription.currentPeriodEndsAt);
  const cancelled = !!subscription.cancelledAt;
  const oneOff = subscription.method !== 'card';

  const status = entitlements.inTrial
    ? { label: 'Free trial', tone: 'brand' as const }
    : cancelled
      ? { label: `Ends ${until}`, tone: 'warning' as const }
      : { label: 'Active', tone: 'brand' as const };

  const nextLine = cancelled
    ? { label: 'MindBridge+ until', value: until }
    : oneOff
      ? { label: 'Paid until', value: until }
      : { label: entitlements.inTrial ? 'First payment' : 'Renews on', value: until };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setConfirming(false);
    } catch {
      setError("We couldn't update your subscription. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <UpgradeLayout title="MindBridge+" nav="back">
      <View style={{ gap: t.spacing[3] }}>
        <PageTitle>{`MindBridge+ ${plan.name}`}</PageTitle>
        <Tag label={status.label} tone={status.tone} />
      </View>

      <DetailRows
        rows={[
          { label: 'Price', value: `${formatNaira(plan.priceKobo)} ${slashInterval(plan)}`, spoken: `${spokenNaira(plan.priceKobo)} per ${plan.interval}` },
          nextLine,
          {
            label: 'Pay with',
            value: subscription.cardLast4 ? `Card ending ${subscription.cardLast4}` : methodLabel[subscription.method],
          },
        ]}
      />

      {pending && (
        <Note icon="clock" tone="warning" actionLabel="View" onPress={() => router.push('/upgrade/pending')}>
          A payment is waiting to confirm.
        </Note>
      )}

      {error && (
        <Note tone="danger" icon="alert" live>
          {error}
        </Note>
      )}

      {cancelled ? (
        <Card gap={3}>
          <Text variant="labelStrong" accessibilityRole="header">
            Cancelled
          </Text>
          <Text color="inkMuted">{`You keep MindBridge+ until ${until}. After that you're on the free plan, and nothing you wrote is lost.`}</Text>
          <Button label="Keep MindBridge+" fullWidth loading={busy} loadingLabel="Turning renewal back on…" onPress={() => run(() => subscriptionState.resume())} />
        </Card>
      ) : oneOff ? (
        <Card gap={3}>
          <Text variant="labelStrong" accessibilityRole="header">
            Paid by {methodLabel[subscription.method].toLowerCase()}
          </Text>
          <Text color="inkMuted">{`This doesn't renew by itself, so there is nothing to cancel. We'll remind you before ${until}.`}</Text>
          <Button variant="secondary" label={`Pay for another ${plan.interval}`} fullWidth onPress={() => router.push(`/upgrade/checkout?plan=${plan.id}`)} />
        </Card>
      ) : confirming ? (
        <Card gap={3} variant="help">
          <Text variant="labelStrong" accessibilityRole="header">
            Cancel MindBridge+?
          </Text>
          <Text>
            {entitlements.inTrial
              ? `Your trial ends on ${until} and you won't be charged. Your entries and check-ins stay.`
              : `You keep MindBridge+ until ${until}, then move to the free plan. Your entries and check-ins stay.`}
          </Text>
          <Button variant="danger" label="Cancel subscription" fullWidth loading={busy} loadingLabel="Cancelling…" onPress={() => run(() => subscriptionState.cancel())} />
          <Button variant="secondary" label="Keep MindBridge+" fullWidth onPress={() => setConfirming(false)} />
        </Card>
      ) : null}

      {entitlements.inTrial && !cancelled && (
        <Note icon="bell" tone="brand">
          {`We'll remind you 2 days before your trial ends on ${until}.`}
        </Note>
      )}

      <View style={{ gap: t.spacing[3] }}>
        <Button variant="secondary" label="Change plan" fullWidth onPress={() => router.push(`/upgrade?plan=${plan.id}`)} />
        {!cancelled && !oneOff && !confirming && (
          <Button variant="dangerOutline" label="Cancel subscription" fullWidth onPress={() => setConfirming(true)} />
        )}
        <Button variant="text" label="Restore purchase" fullWidth onPress={() => router.push('/upgrade/restore')} />
      </View>
    </UpgradeLayout>
  );
}
