import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import {
  fontFamily,
  legacyColorMap,
  typeScale,
  useTheme,
  type ColorName,
  type ColorToken,
  type FontWeight,
  type TextStyleName,
  type TypeVariant,
} from '@/theme';

export type TextVariant = TextStyleName | TypeVariant;

export type TextProps = RNTextProps & {
  /**
   * Steady Ground style (title1, body, label, caption...). The older Figma
   * names (h5, label2, body3...) still work and keep the 16sp floor.
   */
  variant?: TextVariant;
  /** Override the variant's weight. */
  weight?: FontWeight;
  /** Theme colour name (ink, inkMuted, green700...) or a legacy name (text, textMuted, primary...). */
  color?: ColorName | ColorToken;
};

/**
 * App text: DM Sans, the type scale with the 16sp floor, colours from the
 * active theme. System font scaling stays on.
 */
export function Text({ variant = 'body', weight, color = 'ink', style, ...rest }: TextProps) {
  const theme = useTheme();
  const isToken = variant in theme.text;
  const base = isToken ? theme.text[variant as TextStyleName] : typeScale[variant as TypeVariant];
  const family = weight ? fontFamily[weight] : isToken ? undefined : fontFamily.regular;
  const colorName: ColorName = color in theme.colors ? (color as ColorName) : legacyColorMap[color as ColorToken];
  return (
    <RNText
      {...rest}
      style={[base, family ? { fontFamily: family } : null, { color: theme.colors[colorName] }, style]}
    />
  );
}
