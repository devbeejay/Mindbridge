import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentColumn } from '@/components/layout';
import { GetHelpButton, Text } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import { colors, scaleHeading, space, typeScale } from '@/theme';

type ScreenProps = {
  title: string;
  /** Show the Get help pill in the header. On by default for main screens. */
  showGetHelp?: boolean;
  children?: ReactNode;
};

/**
 * Basic main-screen frame: safe area, title row with Get help, scrollable body.
 * Content sits in one centred reading column (fluid on phones, at most 560 of
 * content on tablets and desktops), and the title grows a little on bigger screens.
 */
export function Screen({ title, showGetHelp = true, children }: ScreenProps) {
  const layout = useLayout();
  const titleSize = scaleHeading(typeScale.h5.fontSize ?? 24, layout);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ContentColumn
          style={[styles.body, layout.device === 'mobile' ? { gap: space.base } : { gap: space.lg, paddingTop: space.lg }]}>
          <View style={styles.header}>
            <Text
              variant="h5"
              weight="semiBold"
              accessibilityRole="header"
              style={[styles.title, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.25) }]}>
              {title}
            </Text>
            {showGetHelp && <GetHelpButton />}
          </View>
          {children}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingVertical: space.sm,
  },
  title: { flexShrink: 1 },
  body: { paddingBottom: space.xl3 },
});
