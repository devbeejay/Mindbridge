import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, Card, CardDivider, CheckboxIndicator, Note, SwitchIndicator, Text, Touchable } from '@/components/ui';
import { consentPurposes as purposes } from '@/features/onboarding/consentPurposes';
import { useOnboarding, type ConsentPurpose } from '@/features/onboarding/OnboardingContext';
import { minTapTarget, space } from '@/theme';

/**
 * Figma: Flow 1 / Privacy and consent (NDPA) (346:949). One choice per
 * purpose, saved with the date and policy version.
 *
 * Differences from Figma, for privacy by default (to confirm in legal review):
 * required boxes start unticked so agreeing is an active step, and both
 * optional switches start off (Figma shows Reminders on).
 */
export default function ConsentScreen() {
  const { recordConsent } = useOnboarding();
  const [values, setValues] = useState<Record<ConsentPurpose, boolean>>({
    termsAndPrivacy: false,
    storeEntries: false,
    usageAnalytics: false,
    reminders: false,
  });
  const set = (key: ConsentPurpose, v: boolean) => setValues((s) => ({ ...s, [key]: v }));
  const canContinue = purposes.filter((p) => p.required).every((p) => values[p.key]);

  return (
    <OnboardingLayout
      showBack={false}
      gap={22}
      footer={
        <>
          <Button
            label="Agree and continue"
            disabled={!canContinue}
            onPress={() => {
              recordConsent(values);
              router.push('/onboarding/age');
            }}
          />
          {/* Opens the in-app policy once it exists. */}
          <Button variant="text" accessibilityRole="link" label="Read the full Privacy Policy" style={styles.policyLink} />
        </>
      }>
      <ScreenTitle
        title="Your data, your call"
        subtitle="Here’s what we keep and why. You can change the optional ones any time in Profile."
      />
      <Card padding={0}>
        {purposes.map((p, i) => (
          <View key={p.key}>
            {i > 0 && <CardDivider />}
            <Touchable
              accessibilityRole={p.required ? 'checkbox' : 'switch'}
              accessibilityLabel={`${p.title}. ${p.body}`}
              state={{ checked: values[p.key] }}
              onPress={() => set(p.key, !values[p.key])}
              style={styles.row}>
              <View style={styles.rowText}>
                {/* Figma: 15px title and 12px detail; raised to the 16sp floor. */}
                <Text variant="labelStrong" color="pine">
                  {p.title}
                </Text>
                <Text variant="caption" color="inkMuted">
                  {p.body}
                </Text>
              </View>
              {p.required ? (
                <CheckboxIndicator checked={values[p.key]} />
              ) : (
                <SwitchIndicator value={values[p.key]} />
              )}
            </Touchable>
          </View>
        ))}
      </Card>
      <Note icon="shieldCheck">You can export or delete everything from Profile at any time.</Note>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.base, minHeight: minTapTarget },
  rowText: { flex: 1, gap: 3 },
  policyLink: { alignSelf: 'center' },
});
