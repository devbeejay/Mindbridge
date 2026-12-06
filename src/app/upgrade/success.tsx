import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { PageTitle, ResultBadge, TickList, UpgradeLayout, exitUpgrade } from '@/components/subscription/parts';
import { Button, Card, Note, Text } from '@/components/ui';
import { plusBenefits } from '@/config/subscription';
import { formatDate } from '@/features/subscription/format';
import { useSubscription } from '@/features/subscription/subscriptionState';
import { useTheme } from '@/theme';

/** Figma Flow 7: Payment success (350:1149). "Now unlocked" trimmed to Phase 1. */
export default function PaymentSuccessScreen() {
  const t = useTheme();
  const { subscription, entitlements, loaded } = useSubscription();
  if (!loaded) return null;
  if (!subscription || entitlements.tier !== 'plus') return <Redirect href="/upgrade" />;

  const until = formatDate(subscription.currentPeriodEndsAt);
  const body = entitlements.inTrial
    ? `Your free trial runs until ${until}. Cancel any time in Profile.`
    : subscription.autoRenews
      ? `MindBridge+ renews on ${until}. Cancel any time in Profile.`
      : `MindBridge+ is on until ${until}. We'll remind you before it ends.`;

  return (
    <UpgradeLayout onNav={exitUpgrade} footer={<Button label="Start exploring" size="lg" fullWidth onPress={exitUpgrade} />}>
      <View style={{ gap: t.spacing[4], alignItems: 'center' }}>
        <ResultBadge tone="success" icon="checkBold" />
        <PageTitle center>Welcome to MindBridge+</PageTitle>
        <Text color="inkMuted" style={{ textAlign: 'center' }}>
          {body}
        </Text>
      </View>
      <Card>
        <TickList title="Now unlocked" items={plusBenefits} />
      </Card>
      <Note icon="info" tone="brand">
        {entitlements.inTrial ? "You won't be charged before the trial ends." : 'A receipt is on its way to your email.'}
      </Note>
    </UpgradeLayout>
  );
}
