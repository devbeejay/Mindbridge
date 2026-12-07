import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, CardDivider, Note, SwitchRow, Tag, Text } from '@/components/ui';
import { formatLongDate } from '@/features/account/format';
import { backToProfile } from '@/features/account/navigation';
import { consentPurposes } from '@/features/onboarding/consentPurposes';
import {
  PRIVACY_POLICY_VERSION,
  useOnboarding,
  type ConsentPurpose,
  type ConsentRecord,
} from '@/features/onboarding/OnboardingContext';
import { space } from '@/theme';

/** Someone who signed in before consent was saved on this phone agreed to the required purposes to get here. */
const ASSUMED: Record<ConsentPurpose, boolean> = {
  termsAndPrivacy: true,
  storeEntries: true,
  usageAnalytics: false,
  reminders: false,
};

/**
 * Flow 8 / Privacy choices (NDPA consent, editable from Profile; missing in Figma).
 * Optional purposes switch on and off here, and every change is recorded with
 * its date and policy version. Required purposes can only be withdrawn by
 * deleting the account, which this screen says plainly.
 */
export default function PrivacyScreen() {
  const { consent, consentHistory, recordConsent } = useOnboarding();
  const current = consent?.purposes ?? ASSUMED;
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const toggle = (key: ConsentPurpose, on: boolean) => {
    recordConsent({ ...current, [key]: on }, 'settings');
    setSavedAt(new Date().toISOString());
  };

  const history = [consent, ...consentHistory].filter((r): r is ConsentRecord => !!r).slice(0, 5);

  return (
    <OnboardingLayout onBack={backToProfile} gap={22}>
      <ScreenTitle
        title="Privacy choices"
        subtitle="What MindBridge keeps and why, under the Nigeria Data Protection Act. Change the optional ones any time."
      />

      <View style={styles.group}>
        <Text variant="labelStrong" color="inkMuted" accessibilityRole="header">
          Needed to use MindBridge
        </Text>
        <Card padding={0}>
          {consentPurposes
            .filter((p) => p.required)
            .map((p, i) => (
              <View key={p.key}>
                {i > 0 && <CardDivider />}
                <View style={styles.row} accessible accessibilityLabel={`${p.title}. ${p.body}. Agreed.`}>
                  <View style={styles.rowText}>
                    <Text variant="labelStrong" color="pine">
                      {p.title}
                    </Text>
                    <Text variant="caption" color="inkMuted">
                      {p.body}
                    </Text>
                  </View>
                  <Tag label="Agreed" icon="check" />
                </View>
              </View>
            ))}
        </Card>
        <Note icon="info" actionLabel="Delete account" onPress={() => router.push('/account/delete')}>
          To withdraw these, delete your account.
        </Note>
      </View>

      <View style={styles.group}>
        <Text variant="labelStrong" color="inkMuted" accessibilityRole="header">
          Your choice
        </Text>
        <Card padding={0}>
          {consentPurposes
            .filter((p) => !p.required)
            .map((p, i) => (
              <View key={p.key}>
                {i > 0 && <CardDivider />}
                <SwitchRow
                  title={p.title}
                  description={p.body}
                  value={current[p.key]}
                  onValueChange={(on) => toggle(p.key, on)}
                />
              </View>
            ))}
        </Card>
        {savedAt ? (
          <Note icon="checkGreen" tone="success" live>
            Saved. We recorded this change on {formatLongDate(savedAt)}.
          </Note>
        ) : null}
      </View>

      <View style={styles.group}>
        <Text variant="labelStrong" color="inkMuted" accessibilityRole="header">
          Record of your choices
        </Text>
        <Card gap={2}>
          {history.length === 0 ? (
            <Text variant="caption" color="inkMuted">
              No changes yet. Policy version {PRIVACY_POLICY_VERSION}.
            </Text>
          ) : (
            history.map((r, i) => (
              <Text key={`${r.recordedAt}-${i}`} variant="caption" color={i === 0 ? 'ink' : 'inkMuted'}>
                {formatLongDate(r.recordedAt)}: {describe(r)}
                {i === 0 ? ' (current)' : ''}
              </Text>
            ))
          )}
        </Card>
      </View>

      {/* Opens the in-app policy once it exists. */}
      <Button variant="text" accessibilityRole="link" label="Read the full Privacy Policy" style={styles.link} />
    </OnboardingLayout>
  );
}

function describe(r: ConsentRecord) {
  const optional = consentPurposes.filter((p) => !p.required);
  const on = optional.filter((p) => r.purposes[p.key]).map((p) => p.title.toLowerCase());
  const where = r.source === 'settings' ? 'changed in Profile' : 'set up';
  return `${where}. ${on.length ? `On: ${on.join(', ')}` : 'Optional choices off'}. Policy ${r.policyVersion}.`;
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.base, minHeight: 48 },
  rowText: { flex: 1, gap: 3 },
  link: { alignSelf: 'center' },
});
