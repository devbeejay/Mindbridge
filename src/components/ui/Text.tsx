import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, fontFamily, typeScale, type ColorToken, type FontWeight, type TypeVariant } from '@/theme';

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  weight?: FontWeight;
  color?: ColorToken;
};

/** App text. Uses DM Sans and the type scale with the 16sp accessibility floor. */
export function Text({
  variant = 'body2',
  weight = 'regular',
  color = 'text',
  style,
  ...rest
}: TextProps) {
  return (
    <RNText
      {...rest}
      style={[typeScale[variant], { fontFamily: fontFamily[weight], color: colors[color] }, style]}
    />
  );
}
