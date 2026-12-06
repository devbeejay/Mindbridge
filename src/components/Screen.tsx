import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GetHelpButton, Text } from '@/components/ui';
import { colors, space } from '@/theme';

type ScreenProps = {
  title: string;
  /** Show the Get help pill in the header. On by default for main screens. */
  showGetHelp?: boolean;
  children?: ReactNode;
};

/** Basic main-screen frame: safe area, title row with Get help, scrollable body. */
export function Screen({ title, showGetHelp = true, children }: ScreenProps) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <View style={styles.header}>
        <Text variant="h5" weight="semiBold" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {showGetHelp && <GetHelpButton />}
      </View>
      <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  title: { flexShrink: 1 },
  body: { paddingHorizontal: space.md, paddingBottom: space.xl3, gap: space.base },
});
