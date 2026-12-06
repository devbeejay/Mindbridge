import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { Card, CardDivider, CheckboxBox, Note, OnboardingLayout, ScreenTitle, linkTextStyle } from '@/components/onboarding';
import { Button, Text } from '@/components/ui';
import { useOnboarding, type ConsentPurpose } from '@/features/onboarding/OnboardingContext';
import { colors, minTapTarget, space } from '@/theme';

type Purpose = {
  key: ConsentPurpose;
  title: string;
  body: string;
  /** Required purposes use a checkbox and must be ticked to continue. */
  required: boolean;
};

const purposes: Purpose[] = [
  { key: 'termsAndPrivacy', title: 'Terms and Privacy Policy', body: 'Required to create your account', required: true },
  {
    key: 'storeEntries',
    title: 'Store my check-ins and journal',
    // Hosting region is still open (PRD v1.2). Keep this line in step with that decision.
    body: 'Encrypted. Kept in Nigeria unless you say otherwise',
    required: true,
  },
  {
    key: 'usageAnalytics',
    title: 'Share anonymous usage data',
    body: 'Helps us improve. No names or journal text',
    required: false,
  },
  { key: 'reminders', title: 'Reminders and nudges', body: 'Gentle prompts. Change anytime in Settings', required: false },
];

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
          <Pressable accessibilityRole="link" style={styles.policyLink}>
            <Text style={[linkTextStyle, styles.center]}>Read the full Privacy Policy</Text>
          </Pressable>
        </>
      }>
      <ScreenTitle
        title="Your data, your call"
        subtitle="MindBridge follows the Nigeria Data Protection Act. Here is what we keep and why."
      />
      <Card>
        {purposes.map((p, i) => (
          <View key={p.key}>
            {i > 0 && <CardDivider />}
            <Pressable
              accessibilityRole={p.required ? 'checkbox' : 'switch'}
              accessibilityState={{ checked: values[p.key] }}
              accessibilityLabel={`${p.title}. ${p.body}`}
              onPress={() => set(p.key, !values[p.key])}
              style={styles.row}>
              <View style={styles.rowText}>
                {/* Figma: 15px title and 12px detail; raised to the 16sp floor. */}
                <Text variant="label1" weight="semiBold" style={{ color: colors.heading }}>
                  {p.title}
                </Text>
                <Text variant="body4" color="textMuted">
                  {p.body}
                </Text>
              </View>
              {p.required ? (
                <CheckboxBox checked={values[p.key]} />
              ) : (
                <Switch
                  value={values[p.key]}
                  onValueChange={(v) => set(p.key, v)}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor={colors.background}
                  ios_backgroundColor={colors.border}
                  aria-hidden
                />
              )}
            </Pressable>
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
  policyLink: { minHeight: minTapTarget, justifyContent: 'center' },
  center: { textAlign: 'center' },
});
