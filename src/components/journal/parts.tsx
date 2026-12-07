import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { Button, Card, IconButton, Tag, Text, Touchable } from '@/components/ui';
import { entryDateLabel, splitEntry } from '@/features/journal/format';
import { tagLabel } from '@/features/journal/prompts';
import type { JournalEntry } from '@/services/journal';
import type { WeeklyReflection } from '@/services/reflection';
import { useTheme } from '@/theme';

/** Small caps line ("TODAY · 8:15 PM", "WEEKLY REFLECTION"). Figma 12; raised to the 16sp floor. */
export function Overline({ children, color = 'inkMuted' }: { children: string; color?: 'inkMuted' | 'green700' | 'mint' }) {
  const t = useTheme();
  return (
    <Text variant="caption" weight="semiBold" style={[styles.overline, { color: t.colors[color] }]}>
      {children.toUpperCase()}
    </Text>
  );
}

/** Figma: Journal list / Entry card (347:904). The whole card opens the entry. */
export function EntryCard({ entry, onPress }: { entry: JournalEntry; onPress: () => void }) {
  const t = useTheme();
  const { title, preview } = splitEntry(entry.body);
  const date = entryDateLabel(entry.createdAt);
  const tags = entry.tags.map((x) => tagLabel[x]);
  return (
    <Card
      gap={2}
      onPress={onPress}
      accessibilityLabel={[date, title, preview, tags.length ? `About ${tags.join(', ')}` : null, 'Private'].filter(Boolean).join('. ')}>
      <View style={styles.cardTop}>
        <Overline>{date}</Overline>
        <FlowIcon name="lock" color={t.colors.inkMuted} size={16} />
      </View>
      <Text variant="labelStrong" numberOfLines={2}>
        {title}
      </Text>
      {!!preview && (
        <Text variant="caption" color="inkMuted" numberOfLines={2}>
          {preview}
        </Text>
      )}
      {tags.length > 0 && (
        <View style={[styles.tags, { gap: t.spacing[2] }]}>
          {tags.map((l) => (
            <Tag key={l} label={l} />
          ))}
        </View>
      )}
    </Card>
  );
}

/** Figma: Weekly reflection card (347:894), green-700 panel. */
export function ReflectionCard({
  reflection,
  onPress,
  note,
}: {
  reflection: WeeklyReflection;
  onPress: () => void;
  /** Free tier allowance line, e.g. "2 of 3 free reflections left this week". */
  note?: string;
}) {
  const t = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`Weekly reflection. ${reflection.summary}${note ? ` ${note}.` : ''} Read reflection`}
      onPress={onPress}
      onDark
      radius={20}
      style={[styles.reflection, { backgroundColor: t.colors.green700, padding: 18, gap: t.spacing[2] }]}>
      <View style={styles.row}>
        <FlowIcon name="sparkles" color={t.colors.mint} />
        <Overline color="mint">Weekly reflection</Overline>
      </View>
      <Text variant="label" style={{ color: t.colors.onPrimary }}>
        {reflection.summary}
      </Text>
      <View style={styles.row}>
        <Text variant="labelStrong" style={{ color: t.colors.onPrimary }}>
          Read reflection
        </Text>
        <FlowIcon name="chevronRight" color={t.colors.onPrimary} size={16} />
      </View>
      {note && (
        <Text variant="caption" style={{ color: t.colors.mint }}>
          {note}
        </Text>
      )}
    </Touchable>
  );
}

/** Figma: Journal · loading (375:1070). Grey bars in an entry-shaped card. */
export function SkeletonCard() {
  const t = useTheme();
  const bar = (w: `${number}%`) => <View style={[styles.bar, { width: w, backgroundColor: t.colors.border }]} />;
  return (
    <Card gap={3}>
      {bar('40%')}
      {bar('100%')}
      {bar('64%')}
    </Card>
  );
}

/**
 * Centred state with a round illustration, title, text and up to two actions
 * (Figma: Journal · empty 375:997 and Journal · load error 376:865).
 */
export function StatePanel({
  icon,
  tone,
  title,
  body,
  primary,
  secondary,
}: {
  icon: FlowIconName;
  tone: 'brand' | 'warning';
  title: string;
  body: string;
  primary: { label: string; onPress: () => void };
  secondary: { label: string; onPress: () => void };
}) {
  const t = useTheme();
  const warning = tone === 'warning';
  return (
    <View style={[styles.state, { gap: t.spacing[3] }]}>
      <View style={[styles.illustration, { backgroundColor: warning ? t.colors.helpBg : t.colors.greenSoft }]}>
        <FlowIcon name={icon} color={warning ? t.colors.helpIcon : t.colors.green700} size={40} />
      </View>
      <Text variant="title2" accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text color="inkMuted" style={styles.center}>
        {body}
      </Text>
      <View style={[styles.actions, { gap: 10 }]}>
        <Button label={primary.label} onPress={primary.onPress} fullWidth />
        <Button variant="secondary" label={secondary.label} onPress={secondary.onPress} fullWidth />
      </View>
    </View>
  );
}

/** Back button, centred title and an optional action (Figma entry and reflection headers). */
export function SubHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.subHeader, { gap: t.spacing[2] }]}>
      <IconButton icon="chevronLeft" accessibilityLabel="Go back" onPress={onBack} />
      <Text variant="labelStrong" accessibilityRole="header" style={[styles.center, styles.flex]} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  overline: { letterSpacing: 0.4 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap' },
  reflection: { borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bar: { height: 14, borderRadius: 7 },
  state: { alignItems: 'center', paddingVertical: 48 },
  illustration: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  actions: { alignSelf: 'stretch', paddingVertical: 8 },
  subHeader: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  flex: { flex: 1 },
  side: { minWidth: 48, alignItems: 'flex-end' },
});
