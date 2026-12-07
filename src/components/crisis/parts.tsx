import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CheckInLayout } from '@/components/checkin';
import { Button, Card, IconButton, Tag, Text, Touchable } from '@/components/ui';
import type { Helpline } from '@/config/helplines';
import { useCall } from '@/features/crisis/useCall';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { useTheme } from '@/theme';

import { CrisisIcon } from './CrisisIcon';

/** Leaves a crisis screen: back if there is history (deep links have none), else the given route. */
export function leave(fallback: Href = '/need-help') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/**
 * Frame for every crisis screen: back (or close) button and a title that
 * takes screen-reader focus on open. Uses the check-in frame, so it scrolls
 * on short screens and keeps one reading column on tablets and desktops.
 */
export function CrisisLayout({
  title,
  children,
  close = false,
  fallback,
}: {
  title: string;
  children: ReactNode;
  /** Close (X) instead of back, for the Need help modal. */
  close?: boolean;
  fallback?: Href;
}) {
  const t = useTheme();
  const headingRef = useFocusOnMount();
  return (
    <CheckInLayout top={t.spacing[2]} gap={t.spacing[4]}>
      <View style={[styles.header, { gap: t.spacing[3] }]}>
        <IconButton
          icon={close ? <CrisisIcon name="close" color={t.colors.ink} size={20} /> : 'back'}
          accessibilityLabel={close ? 'Close' : 'Go back'}
          onPress={() => leave(fallback ?? (close ? '/' : '/need-help'))}
        />
        <View ref={headingRef} accessible accessibilityRole="header" style={styles.flex}>
          <Text variant="title2">{title}</Text>
        </View>
      </View>
      {children}
    </CheckInLayout>
  );
}

/** One helpline: who it's for, hours, cost and a Call button. */
export function HelplineCard({ line, emphasis = false }: { line: Helpline; emphasis?: boolean }) {
  const t = useTheme();
  const call = useCall();
  return (
    <Card variant={emphasis ? 'help' : 'outlined'} gap={3}>
      <View style={{ gap: t.spacing[1] }}>
        <Text variant="labelStrong">{line.name}</Text>
        <Text variant="caption" color="inkMuted">
          {line.forWho}
        </Text>
      </View>
      <View style={[styles.tags, { gap: t.spacing[2] }]}>
        <Tag label={line.hours} tone="neutral" />
        <Tag label={line.cost} tone="neutral" />
      </View>
      <Button
        variant={emphasis ? 'primary' : 'secondary'}
        icon={<CrisisIcon name="phone" color={emphasis ? t.colors.onPrimary : t.colors.green700} size={20} />}
        label={`Call ${line.display}`}
        accessibilityLabel={`Call ${line.name}, ${line.display.split('').join(' ')}`}
        onPress={() => call(line)}
      />
    </Card>
  );
}

/** Soft disc with an icon, for the top of state screens (call failed, sent). */
export function StateDisc({ children, tone = 'help' }: { children: ReactNode; tone?: 'help' | 'brand' }) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.disc,
        { backgroundColor: tone === 'help' ? t.colors.helpBg : t.colors.greenSoft, borderColor: tone === 'help' ? t.colors.helpBorder : t.colors.greenSoft },
      ]}>
      {children}
    </View>
  );
}

/** Tap-to-add suggestion: a pill with a plus. A button, not a toggle; long text wraps. */
export function IdeaPill({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`Add: ${label}`}
      onPress={onPress}
      radius={t.radii.full}
      style={[
        styles.pill,
        {
          minHeight: t.sizes.tapMin,
          paddingHorizontal: t.spacing[3],
          gap: t.spacing[1],
          borderRadius: t.radii.full,
          borderWidth: t.sizes.hairline,
          borderColor: t.colors.borderStrong,
          backgroundColor: t.colors.surface,
        },
      ]}>
      <CrisisIcon name="plus" color={t.colors.green700} size={18} />
      <Text variant="label" style={styles.shrink}>
        {label}
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%' },
  shrink: { flexShrink: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap' },
  disc: { width: 88, height: 88, borderRadius: 44, borderWidth: 1, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
});
