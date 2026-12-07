import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { ContentColumn } from '@/components/layout';
import { Card, Chip, IconButton, Note, RadioIndicator, SelectGroup, Text, Touchable } from '@/components/ui';
import { pricingStatus, supportEmail } from '@/config/subscription';
import { useFocusOnMount } from '@/features/checkin/useFocusOnMount';
import { useLayout } from '@/hooks/useLayout';
import { scaleHeading, useTheme } from '@/theme';

import { PayIcon, type PayIconName } from './PayIcon';

/** Leave the upgrade flow: back if there is somewhere to go, else Today. */
export function leaveUpgrade() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Close everything in the flow and land on Today (after paying, or "come back later"). */
export function exitUpgrade() {
  router.dismissTo('/');
}

export function contactSupport(reference?: string) {
  const subject = encodeURIComponent(reference ? `Payment ${reference}` : 'MindBridge+ payment');
  void Linking.openURL(`mailto:${supportEmail}?subject=${subject}`).catch(() => undefined);
}

/**
 * Frame for every Flow 7 screen: header with close or back and an optional
 * centred title, scrolling body, actions pinned under the content.
 */
export function UpgradeLayout({
  title,
  nav = 'close',
  onNav = leaveUpgrade,
  footer,
  children,
}: {
  title?: string;
  nav?: 'close' | 'back';
  onNav?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const t = useTheme();
  const layout = useLayout();
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.surface }]}>
      <ScrollView contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled">
        <ContentColumn grow style={{ gap: t.spacing[5], paddingTop: layout.device === 'mobile' ? t.spacing[3] : t.spacing[6], paddingBottom: t.spacing[4] }}>
          <View style={[styles.header, { gap: t.spacing[2] }]}>
            <IconButton
              icon={nav === 'close' ? <PayIcon name="close" color={t.colors.ink} /> : 'chevronLeft'}
              accessibilityLabel={nav === 'close' ? 'Close' : 'Go back'}
              onPress={onNav}
            />
            {title ? (
              <Text variant="labelStrong" accessibilityRole="header" style={[styles.flex, styles.center]} numberOfLines={1}>
                {title}
              </Text>
            ) : (
              <View style={styles.flex} />
            )}
            <View style={styles.side} />
          </View>
          {children}
          {footer ? (
            <>
              <View style={styles.flex} />
              <View style={{ gap: t.spacing[3] }}>{footer}</View>
            </>
          ) : null}
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Page heading that takes screen-reader focus when the screen opens. */
export function PageTitle({ children, center }: { children: string; center?: boolean }) {
  const layout = useLayout();
  const ref = useFocusOnMount();
  const size = scaleHeading(24, layout);
  return (
    <View ref={ref} accessible accessibilityRole="header" focusable={false} style={styles.noOutline}>
      <Text variant="title1" style={[{ fontSize: size, lineHeight: Math.round(size * 1.3) }, center && styles.center]}>
        {children}
      </Text>
    </View>
  );
}

/** Round badge above a result title (Payment failed / success). */
export function ResultBadge({ tone, icon }: { tone: 'success' | 'warning' | 'neutral'; icon: PayIconName }) {
  const t = useTheme();
  const c = t.colors;
  const ring = tone === 'success' ? c.greenSoft : tone === 'warning' ? c.helpBg : c.surfaceSunken;
  const disc = tone === 'success' ? c.green700 : tone === 'warning' ? c.helpBg : c.surfaceSunken;
  const ink = tone === 'success' ? c.onPrimary : tone === 'warning' ? c.helpIcon : c.ink;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.ring, { backgroundColor: ring }]}>
      <View style={[styles.disc, { backgroundColor: disc, borderColor: tone === 'warning' ? c.helpBorder : 'transparent' }]}>
        <PayIcon name={icon} color={ink} size={32} />
      </View>
    </View>
  );
}

/** List with green ticks (Always free, Now unlocked). */
export function TickList({ items, title }: { items: string[]; title?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing[3] }}>
      {title ? (
        <Text variant="labelStrong" accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View accessibilityRole="list" style={{ gap: t.spacing[3] }}>
        {items.map((item) => (
          <View key={item} accessibilityRole={undefined} style={[styles.row, { gap: t.spacing[3] }]}>
            <View aria-hidden style={[styles.tick, { backgroundColor: t.colors.greenSoft }]}>
              <FlowIcon name="check" color={t.colors.green700} size={14} />
            </View>
            <Text style={styles.flex}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Numbered tips in a card (Payment failed "Things to try"). */
export function StepList({ title, items }: { title: string; items: string[] }) {
  const t = useTheme();
  return (
    <Card gap={3}>
      <Text variant="labelStrong" accessibilityRole="header">
        {title}
      </Text>
      {items.map((item, i) => (
        <View key={item} style={[styles.row, { gap: t.spacing[3] }]} accessible accessibilityLabel={`${i + 1}. ${item}`}>
          <View style={[styles.index, { backgroundColor: t.colors.greenSoft }]}>
            <Text variant="caption" weight="semiBold" style={{ color: t.colors.green700 }}>
              {String(i + 1)}
            </Text>
          </View>
          <Text style={styles.flex}>{item}</Text>
        </View>
      ))}
    </Card>
  );
}

/** Label and value rows in a card (Checkout summary, Payment pending, Manage). */
export function DetailRows({ rows }: { rows: { label: string; value: string; spoken?: string; strong?: boolean }[] }) {
  const t = useTheme();
  return (
    <Card gap={3}>
      {rows.map((r) => (
        <View key={r.label} accessible accessibilityLabel={`${r.label}: ${r.spoken ?? r.value}`} style={[styles.detail, { gap: t.spacing[3] }]}>
          <Text color="inkMuted">{r.label}</Text>
          <Text weight={r.strong ? 'bold' : 'semiBold'} selectable style={styles.value}>
            {r.value}
          </Text>
        </View>
      ))}
    </Card>
  );
}

/**
 * Radio card for a plan or payment method. Selected gets a 2dp green-700
 * border, a tinted fill and a filled radio, so it doesn't rely on colour.
 */
export function OptionCard({
  title,
  badge,
  subtitle,
  trailing,
  icon,
  selected,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  badge?: string;
  subtitle?: string;
  trailing?: ReactNode;
  icon?: PayIconName;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const t = useTheme();
  const c = t.colors;
  return (
    <Touchable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      state={{ checked: selected, selected }}
      onPress={onPress}
      radius={t.radii.lg}
      style={[
        styles.row,
        {
          gap: t.spacing[3],
          padding: t.spacing[4] - (selected ? 1 : 0),
          minHeight: 72,
          borderRadius: t.radii.lg,
          borderWidth: selected ? 2 : t.sizes.hairline,
          borderColor: selected ? c.green700 : c.border,
          backgroundColor: selected ? c.greenSoft : c.surface,
        },
      ]}>
      {icon ? (
        <View aria-hidden style={[styles.iconDisc, { backgroundColor: selected ? c.surface : c.surfaceSunken }]}>
          <PayIcon name={icon} color={c.pine} />
        </View>
      ) : (
        <RadioIndicator selected={selected} />
      )}
      <View style={[styles.flex, { gap: 2 }]}>
        <View style={[styles.row, styles.wrap, { gap: t.spacing[2] }]}>
          <Text variant="labelStrong">{title}</Text>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: c.green700 }]}>
              <Text variant="caption" weight="semiBold" style={{ color: c.onPrimary }}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        {subtitle ? (
          <Text variant="caption" color="inkMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {icon ? <RadioIndicator selected={selected} /> : null}
    </Touchable>
  );
}

/** Shown while prices are placeholders, so they can't ship unnoticed. */
export function PlaceholderPricingNote() {
  if (pricingStatus !== 'placeholder') return null;
  return (
    <Note tone="warning" icon="info">
      Prices and plans are placeholders until pricing is decided.
    </Note>
  );
}

/** Test controls for the mock payment provider. Never shown with a real provider. */
export function MockControls<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <Card variant="sunken" gap={2}>
      <Text variant="labelStrong">{label}</Text>
      <Text variant="caption" color="inkMuted">
        Test payments only. No money moves.
      </Text>
      <SelectGroup label={label} layout="wrap" gap={2}>
        {options.map((o) => (
          <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(o.value)} fill={false} />
        ))}
      </SelectGroup>
      <View style={{ height: t.spacing[1] }} />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Focus is moved here for screen readers on open; no visible ring for a heading.
  noOutline: Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {},
  grow: { flexGrow: 1 },
  center: { textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  side: { width: 48 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  index: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detail: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' },
  value: { textAlign: 'right', flexShrink: 1 },
  ring: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  disc: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  iconDisc: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
});
