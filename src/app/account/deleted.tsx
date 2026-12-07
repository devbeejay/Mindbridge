import { router, useLocalSearchParams } from 'expo-router';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, GetHelpButton, HeroBadge, Note, Text } from '@/components/ui';
import { formatLongDate } from '@/features/account/format';

/** Flow 8 / Delete confirmed (missing in Figma). */
export default function DeletedScreen() {
  const { recoverUntil, purgeBy } = useLocalSearchParams<{ recoverUntil?: string; purgeBy?: string }>();
  const canRecover = !!recoverUntil;
  return (
    <OnboardingLayout
      showBack={false}
      headerRight={<GetHelpButton />}
      gap={22}
      footer={<Button label="Done" onPress={() => router.replace('/onboarding/welcome')} />}>
      <HeroBadge icon="checkGreen" badge="tint" />
      <ScreenTitle
        title={canRecover ? 'Your account will be deleted' : 'Your account is deleted'}
        subtitle={
          canRecover
            ? "We've signed you out and removed your data from this phone."
            : 'Everything you saved has been removed. Thank you for spending time with MindBridge.'
        }
      />
      {canRecover ? (
        <Card gap={2}>
          <Text variant="labelStrong" color="pine">
            Changed your mind?
          </Text>
          <Text variant="caption" color="inkMuted">
            Sign in before {formatLongDate(recoverUntil)} and everything comes back. After that, it is deleted for good
            {purgeBy ? `, by ${formatLongDate(purgeBy)} at the latest` : ''}.
          </Text>
        </Card>
      ) : null}
      <Note icon="heart" tone="warning">
        If things feel heavy, Get help is always here, even without an account.
      </Note>
    </OnboardingLayout>
  );
}
