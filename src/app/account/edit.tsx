import { useState } from 'react';
import { View } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Button, ChoiceCard, Text, TextField } from '@/components/ui';
import { backToProfile } from '@/features/account/navigation';
import { MAX_NAME_LENGTH, useOnboarding } from '@/features/onboarding/OnboardingContext';
import { userTypeOptions } from '@/features/onboarding/userTypes';
import { space, useTheme } from '@/theme';

/** Opened from the pencil on Profile. Waits for saved answers, so the form never starts empty by mistake. */
export default function EditProfileScreen() {
  const { hydrated } = useOnboarding();
  return hydrated ? <EditProfileForm /> : null;
}

function EditProfileForm() {
  const t = useTheme();
  const { user, displayName, setDisplayName, userType, setUserType } = useOnboarding();
  const [name, setName] = useState(displayName ?? '');
  const [type, setType] = useState(userType);
  const contact = user?.email ?? user?.phone;

  const save = () => {
    setDisplayName(name);
    setUserType(type);
    backToProfile();
  };

  return (
    <OnboardingLayout onBack={backToProfile} gap={space.lg} footer={<Button label="Save changes" onPress={save} />}>
      <ScreenTitle title="Edit profile" />
      <TextField
        label="Name"
        required={false}
        value={name}
        onChangeText={setName}
        maxLength={MAX_NAME_LENGTH}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="done"
        helperText="Shown on your profile. A nickname is fine."
      />
      {contact ? (
        // Changing the sign-in email or number needs a verification step from the backend.
        <TextField
          label={user?.email ? 'Email' : 'Phone number'}
          value={contact}
          disabled
          helperText="You sign in with this. It can’t be changed here yet."
        />
      ) : null}
      <View style={{ gap: t.spacing[3] }}>
        <Text variant="label" accessibilityRole="header">
          What best describes you?
        </Text>
        <View style={{ gap: t.spacing[3] }} accessibilityRole="radiogroup" accessibilityLabel="What best describes you?">
          {userTypeOptions.map((o) => (
            <ChoiceCard
              key={o.value}
              icon={o.icon}
              title={o.title}
              subtitle={o.detail}
              selected={type === o.value}
              onPress={() => setType(o.value)}
            />
          ))}
        </View>
      </View>
    </OnboardingLayout>
  );
}
