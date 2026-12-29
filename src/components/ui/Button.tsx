import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type Theme } from '@/theme';

import { renderIcon, Touchable, useDelayedFlag, type IconSlot, type TouchableProps } from './primitives';
import { Text } from './Text';

/**
 * Variants from Figma "Components" (377:834), Flow 1 sign-up, and the design
 * system's button table. One job each; never two primary buttons on a screen.
 */
export type ButtonVariant =
  /** The one main action per screen. */
  | 'primary'
  /** The alternative next to a primary ("Done for now"). */
  | 'secondary'
  /** Low-emphasis actions inside cards ("Change contact"). */
  | 'soft'
  /** Sign-in options ("Continue with email"). */
  | 'neutral'
  /** Sign-in: Google / Apple with a dark edge. */
  | 'outlineStrong'
  /** "Continue with Apple": white with black text, as Apple's guidelines require. */
  | 'apple'
  /** "Stay anonymous": dashed edge on a light tint. */
  | 'dashed'
  /** "Call emergency services (112)" only. */
  | 'danger'
  /** Destructive actions ("Delete my account"). */
  | 'dangerOutline'
  /** Tertiary links ("Wrong mood? Change it"). Underlined, no fill. */
  | 'text'
  /** Main action inside a dark (highlight) card: mint fill, pine text. */
  | 'onDark'
  /** Text link inside a dark (highlight) card: mint, underlined. */
  | 'textOnDark'
  /** Quiet action inside a dark (highlight) card ("Change"): outlined pill. */
  | 'outlineOnDark'
  /** @deprecated Use "neutral". */
  | 'outline';

export type ButtonSize = 'md' | 'lg';

export type ButtonProps = Omit<TouchableProps, 'children' | 'style' | 'state'> & {
  label: string;
  variant?: ButtonVariant;
  /** md = 48 (default), lg = 56 for the single action at the bottom of a full-screen step. */
  size?: ButtonSize;
  /** Busy: disables the button and, after 400ms, swaps the label for a spinner and `loadingLabel`. */
  loading?: boolean;
  /** Short text shown with the spinner, e.g. "Saving…". Defaults to the label. */
  loadingLabel?: string;
  /** Stretch to the parent width. Default true, except for "text" buttons. */
  fullWidth?: boolean;
  /** Icon before the label (20dp, 8dp gap). */
  icon?: IconSlot;
  /** Icon after the label. */
  iconRight?: IconSlot;
  style?: StyleProp<ViewStyle>;
};

type VariantStyle = {
  bg: string;
  /** Mouse hover (web and desktop only). */
  hoverBg?: string;
  pressedBg?: string;
  border?: string;
  borderWidth?: number;
  dashed?: boolean;
  text: string;
};

/** Apple only allows pure black or white for its logo and title, so this is not a theme colour. */
export const APPLE_BLACK = '#000000';

/** Variant colours from the active theme. Exported for tests and the gallery. */
export function buttonVariantStyle(variant: ButtonVariant, t: Theme): VariantStyle {
  const c = t.colors;
  switch (variant) {
    case 'primary':
      return { bg: c.green700, hoverBg: c.green600, pressedBg: c.pine800, text: c.onPrimary };
    case 'secondary':
      return { bg: c.surface, border: c.green700, borderWidth: t.sizes.strokeStrong, text: c.green700 };
    case 'soft':
      return { bg: c.greenSoft, text: c.green700 };
    case 'neutral':
    case 'outline':
      return { bg: c.surface, border: c.borderStrong, borderWidth: t.sizes.hairline, text: c.ink };
    case 'outlineStrong':
      return { bg: c.surface, border: c.pine, borderWidth: t.sizes.hairline, text: c.pine };
    case 'apple':
      return {
        bg: c.surface,
        hoverBg: c.surfaceSunken,
        border: c.borderStrong,
        borderWidth: t.sizes.hairline,
        text: APPLE_BLACK,
      };
    case 'dashed':
      return { bg: c.greenSoft, border: c.green700, borderWidth: t.sizes.hairline, dashed: true, text: c.pine };
    case 'danger':
      return { bg: c.danger, text: c.onPrimary };
    case 'dangerOutline':
      return { bg: c.surface, border: c.danger, borderWidth: t.sizes.strokeStrong, text: c.danger };
    case 'text':
      return { bg: 'transparent', text: c.green700 };
    case 'onDark':
      return { bg: c.mint, text: c.pine };
    case 'textOnDark':
      return { bg: 'transparent', text: c.mint };
    case 'outlineOnDark':
      return { bg: 'transparent', border: c.onDarkMuted, borderWidth: t.sizes.hairline, text: c.onPrimary };
  }
}

/**
 * Pill button. States: default, hover (primary lightens to green-600), pressed
 * (primary darkens to pine-800, others get the ink overlay), focused (ring), disabled (disabled-bg + ink-muted, no
 * opacity), loading (spinner + text after 400ms, same size).
 */
export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel,
  disabled,
  fullWidth,
  icon,
  iconRight,
  style,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const t = useTheme();
  const v = buttonVariantStyle(variant, t);
  const isText = variant === 'text' || variant === 'textOnDark';
  const onDark = variant === 'onDark' || variant === 'textOnDark' || variant === 'outlineOnDark';
  const isDisabled = !!disabled || loading;
  const showSpinner = useDelayedFlag(loading, t.motion.spinnerDelay);
  const stretch = fullWidth ?? !isText;
  const textColor = isDisabled ? t.colors.inkMuted : v.text;

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      state={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      radius={t.radii.full}
      pressedOverlay={!v.pressedBg && !isText}
      onDark={onDark}
      style={({ pressed, hovered }) => [
        styles.base,
        {
          minHeight: size === 'lg' ? t.sizes.controlHeightLg : t.sizes.controlHeight,
          paddingHorizontal: isText ? t.spacing[2] : t.spacing[5],
          gap: t.spacing[2],
          borderRadius: t.radii.full,
          alignSelf: stretch ? 'stretch' : 'flex-start',
        },
        isDisabled && !isText
          ? { backgroundColor: t.colors.disabledBg }
          : {
              backgroundColor: (pressed && v.pressedBg) || (hovered && v.hoverBg) || v.bg,
              borderColor: v.border,
              borderWidth: v.border ? v.borderWidth : 0,
              borderStyle: v.dashed ? 'dashed' : 'solid',
            },
        style,
      ]}
      {...rest}>
      {showSpinner ? (
        <>
          <ActivityIndicator color={textColor} accessibilityElementsHidden />
          <Text variant="label" numberOfLines={1} style={{ color: textColor }}>
            {loadingLabel ?? label}
          </Text>
        </>
      ) : (
        <>
          {icon ? <View aria-hidden>{renderIcon(icon, textColor, t.sizes.iconSm)}</View> : null}
          <Text
            variant="label"
            numberOfLines={isText ? undefined : 1}
            style={[{ color: textColor }, isText && styles.underline]}>
            {label}
          </Text>
          {iconRight ? <View aria-hidden>{renderIcon(iconRight, textColor, t.sizes.iconSm)}</View> : null}
        </>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
