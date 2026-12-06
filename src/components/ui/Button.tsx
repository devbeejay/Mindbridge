import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontFamily, radius, space, typeScale } from '@/theme';

import { Text } from './Text';

/** Variants from Figma "Components · Button and Bottom nav" (node 377:834). */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'danger'
  | 'dangerOutline'
  /** Flow 1 sign-up: "Continue with Apple". */
  | 'dark'
  /** Flow 1 sign-up: "Continue with Email" (neutral border). */
  | 'outline'
  /** Flow 1 sign-in: Google / Apple (dark border). */
  | 'outlineStrong'
  /** Flow 1 sign-up: "Stay anonymous" (dashed, soft tint). */
  | 'dashed';

type VariantStyle = { background: string; border?: string; borderWidth?: number; dashed?: boolean; text: string };

const variants: Record<ButtonVariant, VariantStyle> = {
  primary: { background: colors.primary, text: colors.textOnPrimary },
  secondary: { background: colors.background, border: colors.primary, text: colors.primary },
  soft: { background: colors.primarySoft, text: colors.primary },
  danger: { background: colors.danger, text: colors.textOnPrimary },
  dangerOutline: { background: colors.background, border: colors.danger, text: colors.danger },
  dark: { background: colors.appleButton, text: colors.textOnPrimary },
  outline: { background: colors.background, border: colors.border, borderWidth: 1, text: colors.heading },
  outlineStrong: { background: colors.background, border: colors.heading, borderWidth: 1, text: colors.heading },
  dashed: {
    background: 'rgba(191,254,226,0.2)', // brandWellness 50 at 20%, as in Figma
    border: colors.primary,
    borderWidth: 1,
    dashed: true,
    text: colors.heading,
  },
};

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  /** Stretch to the parent width (default). Figma shows buttons at full content width. */
  fullWidth?: boolean;
  /** Icon shown before the label (Figma: 20px, 8px gap). */
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  fullWidth = true,
  icon,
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
          borderWidth: v.border ? (v.borderWidth ?? 1.5) : 0,
          borderStyle: v.dashed ? 'dashed' : 'solid',
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <>
          {icon}
          <Text
          numberOfLines={1}
          style={[styles.label, { color: v.text }]}>
          {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: space.md,
    borderRadius: radius.full,
    flexDirection: 'row',
    gap: space.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typeScale.label1,
    fontFamily: fontFamily.medium,
  },
});
