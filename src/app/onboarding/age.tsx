import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, ChoiceCard, Note } from '@/components/ui';
import { useOnboarding, type AgeBand } from '@/features/onboarding/OnboardingContext';
import { space } from '@/theme';

const bands: { value: AgeBand; label: string; detail?: string }[] = [
  { value: '16-17', label: '16 to 17', detail: 'Parent or guardian consent needed' },
  { value: '18-24', label: '18 to 24' },
  { value: '25-34', label: '25 to 34' },
  { value: '35+', label: '35 and over' },
];

/** Figma: Flow 1 / Age check (346:1012). Under-16s go to their own screen. */
export default function AgeCheckScreen() {
  const { ageBand, setAgeBand } = useOnboarding();
  const [selected, setSelected] = useState<AgeBand | null>(ageBand);

  return (
    <OnboardingLayout
      gap={22}
      footer={
        <Button
          label="Continue"
          disabled={!selected}
          onPress={() => {
            if (!selected) return;
            setAgeBand(selected);
            router.push(selected === '16-17' ? '/onboarding/guardian' : '/onboarding/user-type');
          }}
        />
      }>
      <ScreenTitle
        title="How old are you?"
        subtitle="MindBridge is for ages 16 and up. If you are under 18, a parent or guardian needs to say yes first."
      />
      <View style={styles.options} accessibilityRole="radiogroup">
        {bands.map((b) => (
          <ChoiceCard
            key={b.value}
            title={b.label}
            subtitle={b.detail}
            selected={selected === b.value}
            onPress={() => setSelected(b.value)}
          />
        ))}
      </View>
      <Note icon="info" tone="neutral" onPress={() => router.push('/onboarding/under-16')}>
        Under 16? MindBridge is not available yet. Here are free helplines you can call any time.
      </Note>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  options: { gap: space.sm },
});
