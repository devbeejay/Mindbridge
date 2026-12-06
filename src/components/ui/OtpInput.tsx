import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type OtpInputProps = {
  value: string;
  onChange: (code: string) => void;
  /** Number of digits. Default 6. */
  length?: number;
  /** Danger edge on every box (wrong or expired code). Pair with a FieldMessage. */
  error?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
  /** Called once all digits are in. */
  onComplete?: (code: string) => void;
  accessibilityLabel?: string;
};

/** Keep digits only and cap the length. Exported for tests. */
export function sanitizeCode(text: string, length: number) {
  return text.replace(/\D/g, '').slice(0, length);
}

/**
 * Code boxes backed by one hidden TextInput, so paste, SMS autofill
 * (oneTimeCode / sms-otp) and screen readers all work as one field.
 * Boxes are 48 wide with tabular title-2 digits.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  error = false,
  autoFocus = true,
  disabled = false,
  onComplete,
  accessibilityLabel,
}: OtpInputProps) {
  const t = useTheme();
  const ref = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      onPress={() => ref.current?.focus()}
      accessible={false}
      disabled={disabled}
      style={[styles.row, { gap: t.spacing[2] }]}>
      {Array.from({ length }, (_, i) => {
        const digit = value[i];
        const isActive = focused && i === Math.min(value.length, length - 1) && !error;
        const c = t.colors;
        const box = error
          ? { borderColor: c.danger, borderWidth: t.sizes.focusRing, backgroundColor: c.surface }
          : isActive
            ? { borderColor: c.focus, borderWidth: t.sizes.focusRing, backgroundColor: c.surface }
            : digit
              ? { borderColor: c.green700, borderWidth: t.sizes.hairline, backgroundColor: c.greenSoft }
              : {
                  borderColor: c.borderStrong,
                  borderWidth: t.sizes.hairline,
                  backgroundColor: disabled ? c.disabledBg : c.surface,
                };
        return (
          <View
            key={i}
            aria-hidden
            style={[
              styles.box,
              { width: t.sizes.tapMin, height: t.sizes.controlHeightLg, borderRadius: t.radii.md },
              box,
            ]}>
            {digit ? (
              <Text variant="title2" style={styles.digit}>
                {digit}
              </Text>
            ) : isActive ? (
              <View style={[styles.caret, { backgroundColor: c.focus }]} />
            ) : null}
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(text) => {
          const code = sanitizeCode(text, length);
          onChange(code);
          if (code.length === length) onComplete?.(code);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        editable={!disabled}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        accessibilityLabel={accessibilityLabel ?? `${length}-digit code`}
        accessibilityHint="Type the code we sent you"
        aria-invalid={error}
        caretHidden
        style={[styles.hidden, t.text.body]}
        testID="otp-hidden-input"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center' },
  box: { alignItems: 'center', justifyContent: 'center' },
  digit: { fontVariant: ['tabular-nums'] },
  caret: { width: 2, height: 24 },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
