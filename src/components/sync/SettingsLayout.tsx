import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SubHeader } from '@/components/journal';
import { ContentColumn } from '@/components/layout';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/theme';

/**
 * Frame for the Flow 6 settings screens: back button and centred title
 * (Figma "Notifications", "Data and sync"), a scrolling body and an optional
 * footer pinned to the bottom.
 */
export function SettingsLayout({
  title,
  backTo = '/profile',
  footer,
  children,
}: {
  title: string;
  /** Where Back goes when there is no screen to return to (opened from a link). */
  backTo?: Href;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const t = useTheme();
  const layout = useLayout();
  const back = () => (router.canGoBack() ? router.back() : router.replace(backTo));
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.grow}>
        <ContentColumn
          grow
          style={{ gap: t.spacing[4], paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6], paddingBottom: t.spacing[6] }}>
          <SubHeader title={title} onBack={back} />
          {children}
          {footer ? <View style={[styles.footer, { paddingTop: t.spacing[4] }]}>{footer}</View> : null}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  footer: { marginTop: 'auto' },
});
