import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { type PayIconName } from '@/components/subscription/PayIcon';
import { MockControls, OptionCard, UpgradeLayout } from '@/components/subscription/parts';
import { Button, Card, CardDivider, Note, SelectGroup, Text } from '@/components/ui';
import { paymentMethods, trialMethods, type PaymentMethodId } from '@/config/subscription';
import { mockProvider } from '@/features/subscription/demo';
import { formatDate, formatNaira, planById, slashInterval, spokenNaira } from '@/features/subscription/format';
import { isPlanId, subscriptionState } from '@/features/subscription/subscriptionState';
import type { MockOutcomes } from '@/services/payments';
import { useTheme } from '@/theme';

const methodIcon: Record<PaymentMethodId, PayIconName> = { card: 'card', bank_transfer: 'bank', ussd: 'hash', mobile_money: 'phone' };
const gatewayName = { paystack: 'Paystack', flutterwave: 'Flutterwave' } as const;

/** Figma Flow 7: Checkout (Paystack / Flutterwave) (350:1020). */
export default function CheckoutScreen() {
  const t = useTheme();
  const params = useLocalSearchParams<{ plan?: string }>();
  const methods = paymentMethods.filter((m) => m.enabled);
  const [method, setMethod] = useState<PaymentMethodId>(methods[0].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openedAt] = useState(() => Date.now());
  const [mock, setMock] = useState<MockOutcomes | null>(mockProvider?.outcomes ?? null);
  if (!isPlanId(params.plan)) return <Redirect href="/upgrade" />;

  const plan = planById(params.plan);
  const trial = plan.trialDays > 0 && trialMethods.includes(method);
  const price = formatNaira(plan.priceKobo);
  const dueToday = trial ? 0 : plan.priceKobo;
  const firstCharge = new Date(openedAt + plan.trialDays * 86_400_000).toISOString();
  const renews = method === 'card';
  const gateways = [...new Set(methods.map((m) => gatewayName[m.gateway]))].join(' or ');

  const setOutcome = (patch: Partial<MockOutcomes>) => {
    mockProvider?.setOutcomes(patch);
    setMock(mockProvider ? { ...mockProvider.outcomes } : null);
  };

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await subscriptionState.checkout({ planId: plan.id, method, withTrial: trial });
      if (result.status === 'succeeded') router.replace('/upgrade/success');
      else if (result.status === 'pending') router.replace('/upgrade/pending');
      else if (result.reason !== 'cancelled') router.push(`/upgrade/failed?reason=${result.reason}&plan=${plan.id}&method=${method}`);
    } catch {
      setError("We couldn't reach the payment service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const label = trial ? 'Start free trial' : `Pay ${price}`;

  return (
    <UpgradeLayout
      title="Checkout"
      nav="back"
      footer={
        <>
          {error && (
            <Note tone="danger" icon="alert" live>
              {error}
            </Note>
          )}
          <Button
            label={label}
            accessibilityLabel={trial ? undefined : `Pay ${spokenNaira(plan.priceKobo)}`}
            size="lg"
            fullWidth
            loading={busy}
            loadingLabel="Opening secure checkout…"
            onPress={pay}
          />
        </>
      }>
      <Card variant="sunken" gap={3}>
        <View style={styles.between} accessible accessibilityLabel={`MindBridge+ ${plan.name}. ${trial ? `${plan.trialDays}-day free trial. ` : ''}${spokenNaira(plan.priceKobo)} ${slashInterval(plan).replace('/', 'per')}`}>
          <View style={styles.flex}>
            <Text variant="labelStrong">{`MindBridge+ ${plan.name}`}</Text>
            {trial ? (
              <Text variant="caption" color="inkMuted">
                {`${plan.trialDays}-day free trial`}
              </Text>
            ) : null}
          </View>
          <Text variant="labelStrong">{price}</Text>
        </View>
        <CardDivider />
        <View style={styles.between} accessible accessibilityLabel={`Due today: ${dueToday ? spokenNaira(dueToday) : '0 naira'}`}>
          <Text color="inkMuted">Due today</Text>
          <Text weight="bold" style={{ color: t.colors.green700 }}>
            {formatNaira(dueToday)}
          </Text>
        </View>
        {trial ? (
          <View style={styles.between} accessible accessibilityLabel={`Then, from ${formatDate(firstCharge)}: ${spokenNaira(plan.priceKobo)} per ${plan.interval}`}>
            <Text variant="caption" color="inkMuted">{`Then, from ${formatDate(firstCharge)}`}</Text>
            <Text variant="caption" color="inkMuted">{`${price} ${slashInterval(plan)}`}</Text>
          </View>
        ) : (
          <Text variant="caption" color="inkMuted">
            {renews
              ? `Renews every ${plan.interval}. Cancel any time in Profile.`
              : `Pays for one ${plan.interval}. It doesn't renew by itself: we'll remind you before it ends.`}
          </Text>
        )}
      </Card>

      <View style={{ gap: t.spacing[3] }}>
        <Text variant="labelStrong" accessibilityRole="header">
          Pay with
        </Text>
        <SelectGroup label="Pay with">
          {methods.map((m) => (
            <OptionCard
              key={m.id}
              icon={methodIcon[m.id]}
              title={m.label}
              subtitle={`via ${gatewayName[m.gateway]}`}
              selected={method === m.id}
              onPress={() => setMethod(m.id)}
              accessibilityLabel={`${m.label}, via ${gatewayName[m.gateway]}`}
            />
          ))}
        </SelectGroup>
        {plan.trialDays > 0 && !trial && (
          <Note icon="info" tone="neutral">
            The free trial needs a card, because only cards renew by themselves.
          </Note>
        )}
      </View>

      <Note icon="lock" tone="brand">
        {`Payments are handled by ${gateways}. We never see your card number.`}
      </Note>

      {mock && (
        <MockControls
          label={method === 'card' ? 'Card result' : 'Transfer result'}
          value={method === 'card' ? mock.card : mock.transfer}
          options={
            method === 'card'
              ? [
                  { value: 'approve', label: 'Approve' },
                  { value: 'declined', label: 'Decline' },
                  { value: 'insufficient_funds', label: 'Not enough funds' },
                  { value: 'network', label: 'Network error' },
                ]
              : [
                  { value: 'confirmOnCheck', label: 'Arrives' },
                  { value: 'neverArrives', label: 'Not yet' },
                  { value: 'expireFast', label: 'Expires in 15s' },
                ]
          }
          onChange={(v) => setOutcome(method === 'card' ? { card: v as MockOutcomes['card'] } : { transfer: v as MockOutcomes['transfer'] })}
        />
      )}
    </UpgradeLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' },
});
