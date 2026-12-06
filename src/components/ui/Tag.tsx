import { View } from 'react-native';

import { useTheme } from '@/theme';

import { renderIcon, type IconSlot } from './primitives';
import { Text } from './Text';

export type TagTone = 'brand' | 'warning' | 'neutral';

export type TagProps = {
  label: string;
  tone?: TagTone;
  icon?: IconSlot;
  /** Spoken text if different from the label, e.g. "5-day streak". */
  accessibilityLabel?: string;
};

/** Small non-interactive pill: summary tags ("Heavy workload"), streak pill. */
export function Tag({ label, tone = 'brand', icon, accessibilityLabel }: TagProps) {
  const t = useTheme();
  const c = t.colors;
  const col =
    tone === 'warning'
      ? { bg: c.helpBg, text: c.warningInk }
      : tone === 'neutral'
        ? { bg: c.surfaceSunken, text: c.ink }
        : { bg: c.greenSoft, text: c.green700 };
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: t.spacing[1] + 2,
        minHeight: 32,
        paddingHorizontal: t.spacing[3],
        borderRadius: t.radii.full,
        backgroundColor: col.bg,
        borderWidth: t.mode === 'highContrast' ? t.sizes.hairline : 0,
        borderColor: c.border,
      }}>
      {renderIcon(icon, col.text, 16)}
      <Text variant="label" style={{ color: col.text }}>
        {label}
      </Text>
    </View>
  );
}
