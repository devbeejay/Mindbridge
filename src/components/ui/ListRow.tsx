import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { useTheme } from '@/theme';

import { cardColors } from './Card';
import { renderIcon, Touchable, type IconSlot } from './primitives';
import { Text } from './Text';

export type ListRowTone = 'default' | 'help' | 'locked' | 'fresh' | 'calm';

export type ListRowProps = {
  icon: IconSlot;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  /**
   * help = amber crisis entry point; locked = not available yet, shows a lock and why.
   * fresh (green-100) and calm (soft blue) are tinted suggestion cards on Today.
   */
  tone?: ListRowTone;
  /** What sits at the end. Defaults to a chevron when the row is tappable. */
  trailing?: ReactNode;
};

/**
 * Row card: 40dp icon disc, title in label-strong, one line of caption, chevron.
 * The whole row is one target, at least 64 high.
 */
export function ListRow({ icon, title, subtitle, onPress, tone = 'default', trailing }: ListRowProps) {
  const t = useTheme();
  const c = t.colors;
  const locked = tone === 'locked';
  const tint = tone === 'fresh' ? c.green100 : tone === 'calm' ? c.calm : null;
  const col = locked
    ? { bg: c.disabledBg, border: c.border }
    : tint
      ? { bg: tint, border: t.mode === 'highContrast' ? c.border : tint }
      : cardColors(tone === 'help' ? 'help' : 'outlined', t);
  const discBg = tone === 'help' || locked || tint ? c.surface : c.greenSoft;
  const iconColor = tone === 'help' ? c.helpIcon : locked ? c.inkMuted : c.green700;
  const label = [title, locked ? 'Locked' : null, subtitle].filter(Boolean).join('. ');

  return (
    <Touchable
      accessibilityRole={onPress && !locked ? 'button' : 'text'}
      accessibilityLabel={label}
      state={{ disabled: locked }}
      disabled={locked || !onPress}
      onPress={onPress}
      radius={t.radii.lg}
      style={[
        styles.row,
        {
          gap: t.spacing[3],
          padding: t.spacing[3],
          minHeight: 64,
          borderRadius: t.radii.lg,
          borderWidth: t.sizes.hairline,
          backgroundColor: col.bg,
          borderColor: col.border,
        },
      ]}>
      <View style={[styles.disc, { width: t.sizes.iconDisc, height: t.sizes.iconDisc, backgroundColor: discBg }]}>
        {locked ? (
          <FlowIcon name="lock" color={iconColor} size={t.sizes.iconSm} />
        ) : (
          renderIcon(icon, iconColor, t.sizes.iconSm)
        )}
      </View>
      <View style={styles.text}>
        <Text variant="labelStrong" color={locked ? 'inkMuted' : 'ink'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="inkMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ?? (onPress && !locked ? <FlowIcon name="chevronRight" color={c.inkMuted} /> : null)}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  disc: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
