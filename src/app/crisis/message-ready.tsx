import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CrisisIcon, CrisisLayout, StateDisc, leave } from '@/components/crisis';
import { Button, Card, ListRow, Note, Text } from '@/components/ui';
import { primaryHelpline } from '@/config/helplines';
import { goHomeThen } from '@/features/checkin/navigation';
import { useCall } from '@/features/crisis/useCall';
import { useCrisis } from '@/features/crisis/useCrisis';
import { launcher } from '@/services/crisis';
import { useTheme } from '@/theme';

/**
 * After the SMS app opens with the trusted-contact message. MindBridge can't
 * see whether it was sent, so the user tells us, then sees the sent state.
 * `?failed=1` when no SMS app could open (tablet, computer).
 *
 * DRAFT WORDING: clinical review required before launch (PRD v1.2 §8).
 */
export default function MessageReadyScreen() {
  const t = useTheme();
  const call = useCall();
  const { contact } = useCrisis();
  const { failed } = useLocalSearchParams<{ failed?: string }>();
  const [sent, setSent] = useState(false);

  if (!contact) {
    return (
      <CrisisLayout title="Trusted contact">
        <Text color="inkMuted">You haven&apos;t added a trusted contact yet.</Text>
        <Button label="Add a trusted contact" onPress={() => router.replace('/crisis/trusted-contact')} />
      </CrisisLayout>
    );
  }

  if (failed === '1' && !sent) {
    return (
      <CrisisLayout title="Couldn't open messages">
        <StateDisc>
          <CrisisIcon name="phoneOff" color={t.colors.helpIcon} size={40} />
        </StateDisc>
        <Text color="inkMuted">
          This device couldn&apos;t open an SMS app. You can send the message from another phone. Here it is.
        </Text>
        <Card variant="help" gap={2}>
          <Text variant="labelStrong">{contact.name}</Text>
          <Text variant="title2" selectable>
            {contact.phone}
          </Text>
          <Text selectable>{contact.message}</Text>
        </Card>
        <Button variant="secondary" label="I sent it another way" onPress={() => setSent(true)} />
        <ListRow
          tone="help"
          icon={<CrisisIcon name="phone" color={t.colors.helpIcon} size={t.sizes.iconSm} />}
          title="Talk to a helpline"
          subtitle={`${primaryHelpline.name}, ${primaryHelpline.hours.toLowerCase()}`}
          onPress={() => call(primaryHelpline)}
        />
      </CrisisLayout>
    );
  }

  if (!sent) {
    return (
      <CrisisLayout title="Your message is ready">
        <StateDisc tone="brand">
          <CrisisIcon name="message" color={t.colors.green700} size={40} />
        </StateDisc>
        <Text color="inkMuted">
          Your SMS app opened with your message to {contact.name}. Press send there when you&apos;re ready. MindBridge
          hasn&apos;t sent anything.
        </Text>
        <Button label="I sent it" onPress={() => setSent(true)} />
        <Button
          variant="secondary"
          label="Open messages again"
          onPress={() => launcher.text(contact.phone, contact.message)}
        />
        <Button variant="text" label="Not now" onPress={() => leave()} />
      </CrisisLayout>
    );
  }

  return (
    <CrisisLayout title="Message sent">
      <StateDisc tone="brand">
        <CrisisIcon name="sent" color={t.colors.green700} size={40} />
      </StateDisc>
      <Note icon="checkGreen" tone="success" live>
        You reached out to {contact.name}. That took strength.
      </Note>
      <Text variant="title3" accessibilityRole="header">
        While you wait to hear back
      </Text>
      <ListRow
        icon={<CrisisIcon name="plan" color={t.colors.green700} size={t.sizes.iconSm} />}
        title="Open my safety plan"
        subtitle="Works without signal"
        onPress={() => router.push('/crisis/safety-plan')}
      />
      <ListRow icon="wind" title="Breathe with me for 1 minute" subtitle="Slow your body down first" onPress={() => goHomeThen('/breathe')} />
      <ListRow
        tone="help"
        icon={<CrisisIcon name="phone" color={t.colors.helpIcon} size={t.sizes.iconSm} />}
        title="Talk to a helpline now"
        subtitle={`${primaryHelpline.name}, ${primaryHelpline.hours.toLowerCase()}`}
        onPress={() => call(primaryHelpline)}
      />
      <View style={styles.spacer} />
      <Button variant="secondary" label="Done" onPress={() => leave()} />
    </CrisisLayout>
  );
}

const styles = StyleSheet.create({
  spacer: { flexGrow: 1 },
});
