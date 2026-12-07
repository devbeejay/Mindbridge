import { forwardRef, useId, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { useTheme } from '@/theme';

import { FieldMessage } from './FieldMessage';
import { renderIcon, type IconSlot } from './primitives';
import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'editable'> & {
  /** Visible label above the field. Never rely on a placeholder as the only label. */
  label: string;
  /** Leading icon (20dp). */
  icon?: IconSlot;
  /** Anything after the input, e.g. a show-password button. */
  trailing?: ReactNode;
  /** Help text under the field. Hidden while an error shows. */
  helperText?: string;
  /** Error message. Shows a 2dp danger edge, an icon and the message. */
  error?: string;
  /** Adds "(optional)" to the label when false. Default true. */
  required?: boolean;
  disabled?: boolean;
};

/**
 * Labelled input (design system "Inputs"): 48dp, radius-md, 1dp border-strong,
 * 2dp green-700 when focused, 2dp danger with a message on error, disabled-bg
 * when disabled. Multiline fields grow with their content.
 */
export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  {
    label,
    icon,
    trailing,
    helperText,
    error,
    required = true,
    disabled = false,
    multiline,
    onFocus,
    onBlur,
    style,
    ...rest
  },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const messageId = useId();
  const borderColor = error ? t.colors.danger : focused ? t.colors.focus : t.colors.borderStrong;
  const strong = !!error || focused;

  return (
    <View style={{ gap: t.spacing[2] }}>
      <Text variant="label">
        {label}
        {!required && (
          <Text variant="label" color="inkMuted">
            {' '}
            (optional)
          </Text>
        )}
      </Text>
      <View
        style={[
          styles.box,
          {
            minHeight: t.sizes.controlHeight,
            borderRadius: t.radii.md,
            paddingHorizontal: t.spacing[4] - (strong ? 1 : 0), // keep text still when the edge thickens
            gap: t.spacing[2],
            borderColor,
            borderWidth: strong ? t.sizes.focusRing : t.sizes.hairline,
            backgroundColor: disabled ? t.colors.disabledBg : t.colors.surface,
          },
          multiline && styles.multiline,
        ]}>
        {renderIcon(icon, t.colors.inkMuted, t.sizes.iconSm)}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          aria-invalid={!!error}
          aria-describedby={error || helperText ? messageId : undefined}
          editable={!disabled}
          multiline={multiline}
          placeholderTextColor={t.colors.inkMuted}
          style={[
            t.text.body,
            styles.input,
            { color: disabled ? t.colors.inkMuted : t.colors.ink, paddingVertical: t.spacing[3] },
            style,
          ]}
          {...webFocusRing}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {trailing}
      </View>
      {error ? (
        <FieldMessage message={error} nativeID={messageId} />
      ) : helperText ? (
        <FieldMessage message={helperText} tone="helper" nativeID={messageId} />
      ) : null}
    </View>
  );
});

/** Web: tells the global focus-ring rule that the box shows focus instead. */
const webFocusRing = Platform.OS === 'web' ? ({ dataSet: { focusring: 'box' } } as object) : {};

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center' },
  multiline: { alignItems: 'flex-start', maxHeight: 200 },
  input: { flex: 1, minWidth: 0 },
});
