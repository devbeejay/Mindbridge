import { router } from 'expo-router';

import { ListRow } from '@/components/ui';
import { formatDate } from '@/features/subscription/format';
import { useSubscription } from '@/features/subscription/subscriptionState';

/** Profile entry to Flow 7: the paywall when free, Manage subscription on MindBridge+. */
export function MindBridgePlusRow() {
  const { entitlements, subscription } = useSubscription();
  const plus = entitlements.tier === 'plus';
  const subtitle = !plus
    ? 'Unlimited reflections and longer trends'
    : entitlements.inTrial
      ? `Free trial until ${formatDate(entitlements.plusUntil!)}`
      : subscription?.cancelledAt
        ? `Ends ${formatDate(entitlements.plusUntil!)}`
        : 'Manage your subscription';
  return (
    <ListRow
      icon="sparkles"
      title={plus ? 'MindBridge+' : 'Try MindBridge+'}
      subtitle={subtitle}
      onPress={() => router.push(plus ? '/upgrade/manage' : '/upgrade')}
    />
  );
}
