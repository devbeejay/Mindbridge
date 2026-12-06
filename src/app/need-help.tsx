import { router } from 'expo-router';
import { Linking, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { PlannedFlows } from '@/components/PlannedFlows';
import { Button, Text } from '@/components/ui';
import { colors, space } from '@/theme';

/**
 * "Need help now" (crisis support, Phase 1). Must work offline, so nothing here
 * may depend on the network.
 *
 * TODO before launch: verify every helpline number and store them on the device.
 */
const EMERGENCY_NUMBER = '112';

export default function NeedHelpScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      {/* Scrolls on short or landscape screens so Close is always reachable; one reading column on wide screens. */}
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn style={styles.body}>
          <Text variant="h5" weight="semiBold" accessibilityRole="header">
            You are not alone
          </Text>
          <Text color="textMuted">
            If you are in danger right now, call emergency services.
          </Text>
          <Button
            variant="danger"
            label={`Call emergency services (${EMERGENCY_NUMBER})`}
            onPress={() => Linking.openURL(`tel:${EMERGENCY_NUMBER}`)}
          />
          <Text variant="body3" color="textMuted">
            Numbers to be confirmed before launch.
          </Text>
          <PlannedFlows
            items={['Call or text my trusted contact', 'My safety plan (offline)', 'Helplines in Nigeria']}
          />
          <Button variant="soft" label="Close" onPress={() => router.back()} />
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  body: { paddingVertical: space.md, gap: space.base },
});
