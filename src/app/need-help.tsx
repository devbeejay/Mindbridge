import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CrisisIcon, CrisisLayout } from '@/components/crisis';
import { Button, Card, ListRow, Note, Text } from '@/components/ui';
import { EMERGENCY, primaryHelpline } from '@/config/helplines';
import { goHomeThen } from '@/features/checkin/navigation';
import { clearCallFollowUp, useCallFollowUp } from '@/features/crisis/callFollowUp';
import { useCall } from '@/features/crisis/useCall';
import { planItemCount, useCrisis } from '@/features/crisis/useCrisis';
import { launcher } from '@/services/crisis';
import { useTheme } from '@/theme';

/**
 * Need help now (Figma Flow 10, 375:925; crisis support, Phase 1). Opened by
 * the Get help pill on every screen. Works fully offline: numbers ship in
 * src/config/helplines.ts, the trusted contact and safety plan are on the
 * device. Nothing is ever sent or dialled without a tap.
 *
 * DRAFT WORDING: clinical review required before launch (PRD v1.2 §8).
 */
export default function NeedHelpScreen() {
  const t = useTheme();
  const call = useCall();
  const { contact, plan } = useCrisis();
  const followUp = useCallFollowUp();
  const items = planItemCount(plan);

  const textContact = async () => {
    if (!contact) return router.push('/crisis/trusted-contact');
    const result = await launcher.text(contact.phone, contact.message);
    router.push({ pathname: '/crisis/message-ready', params: result === 'failed' ? { failed: '1' } : {} });
  };

  return (
    <CrisisLayout title="Need help now" close fallback="/">
      <View style={{ gap: t.spacing[2] }}>
        <Text variant="title1">You&apos;re not alone.</Text>
        <Text color="inkMuted">
          If you might hurt yourself or someone else, or you are in immediate danger, contact emergency services now.
        </Text>
      </View>

      <Button
        variant="danger"
        size="lg"
        icon={<CrisisIcon name="phone" color={t.colors.onPrimary} size={20} />}
        label={`Call ${EMERGENCY.display} (emergency)`}
        accessibilityLabel="Call 1 1 2, emergency services"
        onPress={() => call(EMERGENCY)}
      />
      <Text variant="caption" color="inkMuted">
        112 is free. It isn&apos;t answered in every state yet. If it doesn&apos;t connect, call a helpline below or go to the
        nearest hospital emergency department.
      </Text>

      {followUp ? (
        <Card variant="sunken" gap={3}>
          <Text variant="labelStrong" accessibilityRole="header">
            Did your call connect?
          </Text>
          <View style={[styles.row, { gap: t.spacing[2] }]}>
            <Button variant="secondary" label="Yes" onPress={clearCallFollowUp} style={styles.flex} />
            <Button
              variant="outlineStrong"
              label="No, it didn't"
              style={styles.flex}
              onPress={() => {
                clearCallFollowUp();
                router.push({ pathname: '/crisis/call-status', params: { state: 'no-signal', line: followUp } });
              }}
            />
          </View>
        </Card>
      ) : null}

      <Text variant="title3" accessibilityRole="header">
        Other ways to get support
      </Text>
      <ListRow
        tone="help"
        icon={<CrisisIcon name="phone" color={t.colors.helpIcon} size={t.sizes.iconSm} />}
        title="Talk to a helpline"
        subtitle={`${primaryHelpline.name}, ${primaryHelpline.cost.toLowerCase()}, ${primaryHelpline.hours.toLowerCase()}`}
        onPress={() => call(primaryHelpline)}
      />
      <Button variant="text" label="See all helplines" onPress={() => router.push('/crisis/helplines')} />
      <ListRow
        icon={<CrisisIcon name="message" color={t.colors.green700} size={t.sizes.iconSm} />}
        title={contact ? `Message ${contact.name}` : 'Message a trusted contact'}
        subtitle={contact ? 'Opens your SMS app with your message ready' : 'Not set yet. Add one now'}
        onPress={textContact}
      />
      <ListRow
        icon={<CrisisIcon name="plan" color={t.colors.green700} size={t.sizes.iconSm} />}
        title="My safety plan"
        subtitle={items ? `${items} ${items === 1 ? 'thing' : 'things'} saved. Works offline` : 'Make one now. Works offline'}
        onPress={() => router.push('/crisis/safety-plan')}
      />
      <ListRow icon="wind" title="Breathe with me for 1 minute" subtitle="Slow your body down first" onPress={() => goHomeThen('/breathe')} />

      <Note icon="info" tone="neutral">
        This screen works without internet. Calls and texts need phone signal.
      </Note>
      <Text variant="caption" color="inkMuted" style={styles.center}>
        MindBridge is not an emergency or clinical service.
      </Text>
    </CrisisLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  flex: { flexGrow: 1, flexBasis: 120 },
  center: { textAlign: 'center' },
});
