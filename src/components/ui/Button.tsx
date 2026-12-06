import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontFamily, radius, space, typeScale } from '@/theme';

import { Text } from './Text';

/** Variants from Figma "Components · Button and Bottom nav" (node 377:834). */
export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'danger' | 'dangerOutline';

type VariantStyle = { background: string; border?: string; text: string };

const variants: Record<ButtonVariant, VariantStyle> = {
  primary: { background: colors.primary, text: colors.textOnPrimary },
  secondary: { background: colors.background, border: colors.primary, text: colors.primary },
  soft: { background: colors.primarySoft, text: colors.primary },
  danger: { background: colors.danger, text: colors.textOnPrimary },
  dangerOutline: { background: colors.background, border: colors.danger, text: colors.danger },
};

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  /** Stretch to the parent width (default). Figma shows buttons at full content width. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  fullWidth = true,
  style,
  ...rest
}: ButtonProps) {
  const v = variants[variant];
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.background,
          borderColor: v.border ?? 'transparent',
          borderWidth: v.border ? 1.5 : 0,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <Text
          numberOfLines={1}
          style={[styles.label, { color: v.text }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: space.md,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typeScale.label1,
    fontFamily: fontFamily.medium,
  },
});
