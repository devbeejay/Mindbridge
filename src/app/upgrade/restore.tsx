import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { MockControls, PageTitle, ResultBadge, StepList, UpgradeLayout, contactSupport, exitUpgrade, leaveUpgrade } from '@/components/subscription/parts';
import { Button, Text } from '@/components/ui';
import { mockProvider } from '@/features/subscription/demo';
import { formatDate, planById } from '@/features/subscription/format';
import { subscriptionState } from '@/features/subscription/subscriptionState';
import type { MockOutcomes, RestoreResult } from '@/services/payments';
import { useTheme } from '@/theme';

/** Restore purchase result (PRD v1.2 Manage subscription; not drawn in Figma). */
export default function RestorePurchaseScreen() {
  const t = useTheme();
  const [result, setResult] = useState<RestoreResult | null>(null);
  const [mock, setMock] = useState<MockOutcomes['restore'] | null>(mockProvider?.outcomes.restore ?? null);

  const lookUp = useCallback(
    () => subscriptionState.restore().then(setResult, () => setResult({ status: 'failed', reason: 'network' })),
    [],
  );
  const run = () => {
    setResult(null);
    void lookUp();
  };

  useEffect(() => {
    void lookUp();
  }, [lookUp]);

  const controls = mock && (
    <MockControls
      label="Restore result"
      value={mock}
      options={[
        { value: 'found', label: 'Found' },
        { value: 'none', label: 'Nothing found' },
        { value: 'network', label: 'Offline' },
      ]}
      onChange={(v) => {
        mockProvider?.setOutcomes({ restore: v });
        setMock(v);
        run();
      }}
    />
  );

  if (!result) {
    return (
      <UpgradeLayout title="Restore purchase" nav="back">
        <View style={{ alignItems: 'center', gap: t.spacing[4], paddingVertical: t.spacing[10] }} accessible accessibilityLabel="Looking for your purchase" accessibilityLiveRegion="polite">
          <ActivityIndicator color={t.colors.green700} size="large" />
          <Text color="inkMuted">Looking for your purchase…</Text>
        </View>
      </UpgradeLayout>
    );
  }

  if (result.status === 'restored') {
    const plan = planById(result.subscription.planId);
    return (
      <UpgradeLayout title="Restore purchase" nav="back" onNav={exitUpgrade} footer={<Button label="Done" size="lg" fullWidth onPress={exitUpgrade} />}>
        <View style={{ gap: t.spacing[4], alignItems: 'center' }}>
          <ResultBadge tone="success" icon="checkBold" />
          <PageTitle center>MindBridge+ is back</PageTitle>
          <Text color="inkMuted" style={{ textAlign: 'center' }}>
            {`We found your ${plan.name.toLowerCase()} plan. It's on until ${formatDate(result.subscription.currentPeriodEndsAt)}.`}
          </Text>
        </View>
        {controls}
      </UpgradeLayout>
    );
  }

  const offline = result.status === 'failed';
  return (
    <UpgradeLayout
      title="Restore purchase"
      nav="back"
      onNav={leaveUpgrade}
      footer={
        <>
          <Button label="Try again" size="lg" fullWidth onPress={run} />
          {offline ? null : <Button variant="secondary" label="See plans" fullWidth onPress={() => router.replace('/upgrade')} />}
          <Button variant="text" label="Contact support" fullWidth onPress={() => contactSupport()} />
        </>
      }>
      <View style={{ gap: t.spacing[4], alignItems: 'center' }}>
        <ResultBadge tone={offline ? 'warning' : 'neutral'} icon={offline ? 'alertCircle' : 'refresh'} />
        <PageTitle center>{offline ? "We can't check right now" : "We couldn't find a purchase"}</PageTitle>
        <Text color="inkMuted" style={{ textAlign: 'center' }}>
          {offline
            ? 'Restoring needs a connection. Your MindBridge+ status is saved on this phone, so nothing changes in the meantime.'
            : 'Nothing was charged. A purchase may be linked to a different account.'}
        </Text>
      </View>
      {!offline && (
        <StepList
            title="Things to check"
            items={['Sign in with the account you paid with', 'Bank transfer and USSD payments can take a few minutes to arrive', 'Check your email for a MindBridge+ receipt']}
          />
      )}
      {controls}
    </UpgradeLayout>
  );
}
