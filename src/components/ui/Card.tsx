import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type SpacingKey, type Theme } from '@/theme';

import { Touchable } from './primitives';

export type CardVariant = 'outlined' | 'sunken' | 'highlight' | 'help' | 'fresh';

export type CardProps = {
  /**
   * outlined = surface with a 1dp edge (default), sunken = panel,
   * highlight = pine-800 (one per screen at most), help = amber "Need help" card,
   * fresh = green-100 tint for a suggestion (Today's prompt).
   */
  variant?: CardVariant;
  /** Inner padding as a spacing key. Default 4 (16). Use 0 for cards made of rows. */
  padding?: SpacingKey;
  /** Space between children. */
  gap?: SpacingKey;
  /** Makes the whole card one button. Give it an accessibilityLabel. */
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function cardColors(variant: CardVariant, t: Theme) {
  const c = t.colors;
  switch (variant) {
    case 'sunken':
      return { bg: c.surfaceSunken, border: t.mode === 'highContrast' ? c.border : c.surfaceSunken };
    case 'highlight':
      return { bg: c.pine800, border: c.pine800 };
    case 'help':
      return { bg: c.helpBg, border: c.helpBorder };
    case 'fresh':
      return { bg: c.green100, border: t.mode === 'highContrast' ? c.border : c.green100 };
    default:
      return { bg: c.surface, border: c.border };
  }
}

/** Content container: radius-lg, flat (no shadow), borders separate. */
export function Card({
  variant = 'outlined',
  padding = 4,
  gap,
  onPress,
  accessibilityLabel,
  style,
  children,
}: CardProps) {
  const t = useTheme();
  const col = cardColors(variant, t);
  const boxStyle: StyleProp<ViewStyle> = [
    {
      backgroundColor: col.bg,
      borderColor: col.border,
      borderWidth: t.sizes.hairline,
      borderRadius: t.radii.lg,
      padding: t.spacing[padding],
      gap: gap === undefined ? undefined : t.spacing[gap],
      overflow: 'hidden',
    },
    style,
  ];
  if (onPress) {
    return (
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        radius={t.radii.lg}
        onDark={variant === 'highlight'}
        style={boxStyle}>
        {children}
      </Touchable>
    );
  }
  return <View style={boxStyle}>{children}</View>;
}

/** 1dp rule between rows inside a Card. */
export function CardDivider() {
  const t = useTheme();
  return <View style={{ height: t.sizes.hairline, backgroundColor: t.colors.border }} />;
}
