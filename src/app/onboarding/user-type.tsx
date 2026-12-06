import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { FlowIconName } from '@/components/icons/FlowIcon';
import { OnboardingLayout, ScreenTitle, SkipButton } from '@/components/onboarding';
import { Button, ChoiceCard } from '@/components/ui';
import { useOnboarding, type UserType } from '@/features/onboarding/OnboardingContext';
import { colors, radius, space } from '@/theme';

const types: { value: UserType; title: string; detail: string; icon: FlowIconName }[] = [
  { value: 'student', title: 'Student', detail: 'Coursework, exams, late nights', icon: 'student' },
  { value: 'professional', title: 'Professional', detail: 'Full-time work or early career', icon: 'briefcase' },
  { value: 'freelancer', title: 'Freelancer', detail: 'Self-directed and remote', icon: 'laptop' },
];

/**
 * Figma: Flow 1 / User type (160:8822). First of the set-up questions (the
 * dots show 1 of 3). Goals and the rest come in the next slice.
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
      headerCenter={
        <View style={styles.dots} accessible accessibilityLabel="Step 1 of 3">
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      }
      headerRight={<SkipButton onPress={() => finish(null)} />}
      footer={<Button label="Continue" disabled={!selected} onPress={() => finish(selected)} />}>
      <ScreenTitle title="What best describes you?" subtitle="We'll tailor MindBridge to the rhythms of your day." />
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
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: radius.full, backgroundColor: colors.border },
  dotActive: { width: 22, backgroundColor: colors.primary },
  options: { gap: space.base },
});
