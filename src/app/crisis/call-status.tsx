import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CrisisIcon, CrisisLayout, StateDisc } from '@/components/crisis';
import { Button, Card, ListRow, Text } from '@/components/ui';
import { EMERGENCY, findHelpline, primaryHelpline } from '@/config/helplines';
import { goHomeThen } from '@/features/checkin/navigation';
import { useCall } from '@/features/crisis/useCall';
import { useCrisis } from '@/features/crisis/useCrisis';
import { launcher } from '@/services/crisis';
import { useTheme } from '@/theme';

/**
 * Helpline call states: "failed" (the device couldn't start a call, e.g. a
 * tablet or computer) and "no-signal" (the user told us the call didn't
 * connect). Everything here works offline.
 *
 * DRAFT WORDING: clinical review required before launch (PRD v1.2 §8).
 */
const GENERAL_LINES = ['surpin', 'asido'];

export default function CallStatusScreen() {
  const t = useTheme();
  const call = useCall();
  const { contact } = useCrisis();
  const params = useLocalSearchParams<{ state?: string; line?: string }>();
  const noSignal = params.state === 'no-signal';
  const line = findHelpline(params.line) ?? primaryHelpline;
  // Next line to try: a general 24-hour line other than the one that failed.
  const other = GENERAL_LINES.map(findHelpline).find((h) => h && h.id !== line.id) ?? EMERGENCY;

  const textContact = async () => {
    if (!contact) return router.push('/crisis/trusted-contact');
    const result = await launcher.text(contact.phone, contact.message);
    router.push({ pathname: '/crisis/message-ready', params: result === 'failed' ? { failed: '1' } : {} });
  };

  return (
    <CrisisLayout title={noSignal ? "The call didn't connect" : "Couldn't start the call"}>
      <StateDisc>
        <CrisisIcon name={noSignal ? 'noSignal' : 'phoneOff'} color={t.colors.helpIcon} size={40} />
      </StateDisc>

      {noSignal ? (
        <Text color="inkMuted">
          That can happen when signal is weak. You did the right thing by trying. Here is what you can do now.
        </Text>
      ) : (
        <Text color="inkMuted">
          This device can&apos;t make phone calls. You can call from another phone, or ask someone near you to call with you.
        </Text>
      )}

      <Card variant="help" gap={2}>
        <Text variant="labelStrong">{line.name}</Text>
        <Text variant="title1" selectable accessibilityLabel={line.display.split('').join(' ')}>
          {line.display}
        </Text>
        <Text variant="caption" color="inkMuted">
          {line.hours}. {line.cost}.
        </Text>
      </Card>

      {noSignal ? (
        <View style={{ gap: t.spacing[3] }}>
          <Button
            icon={<CrisisIcon name="phone" color={t.colors.onPrimary} size={20} />}
            label="Try again"
            onPress={() => call(line)}
          />
          <Text variant="caption" color="inkMuted">
            Moving near a window or outside can help. Calls to 112 can sometimes connect on another network when yours has no signal.
          </Text>
          <Button variant="secondary" label={`Call ${other.name}`} onPress={() => call(other)} />
        </View>
      ) : null}

      <Text variant="title3" accessibilityRole="header">
        {noSignal ? 'Other things that can help' : 'While you find a phone'}
      </Text>
      <ListRow
        icon={<CrisisIcon name="message" color={t.colors.green700} size={t.sizes.iconSm} />}
        title={contact ? `Text ${contact.name}` : 'Message a trusted contact'}
        subtitle={contact ? 'A text can go through when a call won’t' : 'Add someone you trust'}
        onPress={textContact}
      />
      <ListRow
        icon={<CrisisIcon name="plan" color={t.colors.green700} size={t.sizes.iconSm} />}
        title="Open my safety plan"
        subtitle="Works without signal"
        onPress={() => router.push('/crisis/safety-plan')}
      />
      <ListRow icon="wind" title="Breathe with me for 1 minute" subtitle="Slow your body down first" onPress={() => goHomeThen('/breathe')} />
      <Text variant="caption" color="inkMuted" style={styles.center}>
        If you are in danger, go to where other people are, or to the nearest hospital emergency department.
      </Text>
    </CrisisLayout>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
