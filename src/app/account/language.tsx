import { StyleSheet, View } from 'react-native';

import { OnboardingLayout, ScreenTitle } from '@/components/onboarding';
import { Card, CardDivider, Note, RadioIndicator, Tag, Text, Touchable } from '@/components/ui';
import { backToProfile } from '@/features/account/navigation';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { minTapTarget, space } from '@/theme';

/** Shown so people know more are planned. Only English can be picked in Phase 1. */
const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', available: true },
  { code: 'pcm', name: 'Nigerian Pidgin', native: 'Naijá', available: false },
  { code: 'yo', name: 'Yoruba', native: 'Èdè Yorùbá', available: false },
] as const;

/** Flow 8 / Language picker (missing in Figma). Phase 1 is English only (PRD v1.2). */
export default function LanguageScreen() {
  const { language, setLanguage } = useOnboarding();
  return (
    <OnboardingLayout onBack={backToProfile} gap={22}>
      <ScreenTitle title="Language" subtitle="Choose the language MindBridge speaks to you in." />
      <View accessibilityRole="radiogroup" accessibilityLabel="Language">
        <Card padding={0}>
          {LANGUAGES.map((l, i) => {
            const selected = l.available && language === l.code;
            return (
              <View key={l.code}>
                {i > 0 && <CardDivider />}
                <Touchable
                  accessibilityRole="radio"
                  accessibilityLabel={l.available ? l.name : `${l.name}. Coming later`}
                  state={{ checked: selected, disabled: !l.available }}
                  disabled={!l.available}
                  onPress={() => l.code === 'en' && setLanguage('en')}
                  style={styles.row}>
                  <View style={styles.text}>
                    <Text variant="labelStrong" color={l.available ? 'pine' : 'inkMuted'}>
                      {l.name}
                    </Text>
                    {l.native !== l.name ? (
                      <Text variant="caption" color="inkMuted">
                        {l.native}
                      </Text>
                    ) : null}
                  </View>
                  {l.available ? <RadioIndicator selected={selected} /> : <Tag label="Coming later" tone="neutral" />}
                </Touchable>
              </View>
            );
          })}
        </Card>
      </View>
      <Note icon="info">More Nigerian languages are on the way. We will let you know when they arrive.</Note>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.base, minHeight: minTapTarget },
  text: { flex: 1, gap: 2 },
});
