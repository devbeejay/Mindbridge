import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { FlowIconName } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle, SkipButton } from '@/components/onboarding';
import { Button, ChoiceCard } from '@/components/ui';
import { useOnboarding, type UserType } from '@/features/onboarding/OnboardingContext';
import { space } from '@/theme';

const types: { value: UserType; title: string; detail: string; icon: FlowIconName }[] = [
  { value: 'student', title: 'Student', detail: 'Coursework, exams, late nights', icon: 'student' },
  { value: 'professional', title: 'Professional', detail: 'Full-time work or early career', icon: 'briefcase' },
  { value: 'freelancer', title: 'Freelancer', detail: 'Self-directed and remote', icon: 'laptop' },
];

/**
 * Figma: Flow 1 / User type (160:8822). Figma shows "1 of 3" step dots, but
 * this is the only set-up question in Phase 1, so the dots are left out.
 */
export default function UserTypeScreen() {
  const { userType, setUserType, complete } = useOnboarding();
  const [selected, setSelected] = useState<UserType | null>(userType);

  const finish = (type: UserType | null) => {
    setUserType(type);
    complete();
    router.replace('/');
  };

  return (
    <OnboardingLayout
      gap={space.xl2}
      headerRight={<SkipButton onPress={() => finish(null)} />}
      footer={<Button label="Continue" disabled={!selected} onPress={() => finish(selected)} />}>
      <ScreenTitle title="What best describes you?" subtitle="Pick the one that fits you best." />
      <View style={styles.options} accessibilityRole="radiogroup">
        {types.map((t) => (
          <ChoiceCard
            key={t.value}
            icon={t.icon}
            title={t.title}
            subtitle={t.detail}
            selected={selected === t.value}
            onPress={() => setSelected(t.value)}
          />
        ))}
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  options: { gap: space.base },
});
