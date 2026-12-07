import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout, HeroTitle } from '@/components/checkin';
import { CrisisIcon } from '@/components/crisis';
import { FlowIcon } from '@/components/icons/FlowIcon';
import { Button, ListRow, Note, Text } from '@/components/ui';
import { goHomeThen } from '@/features/checkin/navigation';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { planItemCount, useCrisis } from '@/features/crisis/useCrisis';
import { useTheme } from '@/theme';

/**
 * Gentle journal safety check-in (PRD v1.2, crisis support, Phase 1). Shown
 * after saving an entry when the local keyword check finds words that may
 * mean the writer is at risk. Nobody is alerted and nothing is sent.
 *
 * No Figma frame exists for this screen; it follows the Rough day follow-up
 * (Flow 2, 419:1100). DRAFT WORDING: a licensed clinical psychologist must
 * review this copy and the keyword list (src/services/safety/keywords.ts)
 * before launch (PRD v1.2 section 8).
 *
 * Offers the offline safety plan (or making one) as well as Need help.
 */
export default function JournalSafetyCheckIn() {
  const t = useTheme();
  const headingRef = useFocusOnMount();
  const done = () => goHomeThen('/journal');
  const hasPlan = planItemCount(useCrisis().plan) > 0;

  return (
    <CheckInLayout>
      <View style={styles.hero}>
        <View style={[styles.disc, { backgroundColor: t.colors.helpBg }]}>
          <FlowIcon name="heart" color={t.colors.helpIcon} size={40} />
        </View>
        <View ref={headingRef} accessible accessibilityRole="header">
          <HeroTitle>Thank you for writing this down.</HeroTitle>
        </View>
        <Text color="inkMuted" style={styles.center}>
          Some of what you wrote sounds really heavy. You don&apos;t have to carry it alone. Would one of these help right now?
        </Text>
      </View>
      <ListRow icon="heart" tone="help" title="Need help now" subtitle="Talk to someone. Free, any time." onPress={() => router.push('/need-help')} />
      <ListRow
        icon={<CrisisIcon name="plan" color={t.colors.green700} size={t.sizes.iconSm} />}
        title={hasPlan ? 'Open my safety plan' : 'Make a safety plan'}
        subtitle={hasPlan ? 'The steps you wrote for times like this' : 'A few steps for hard moments. Works offline'}
        onPress={() => router.push('/crisis/safety-plan')}
      />
      <ListRow icon="wind" title="Breathe for 1 minute" subtitle="Slow your body down first" onPress={() => goHomeThen('/breathe')} />
      <Note icon="lock" tone="neutral">
        Your entry is saved and private. Nobody has been told about it.
      </Note>
      <Button variant="secondary" label="I'm okay for now" onPress={done} />
    </CheckInLayout>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: 4 },
  disc: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
