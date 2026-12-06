import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { Text } from '@/components/ui';
import { colors, fontFamily, typeScale } from '@/theme';

type OtpInputProps = {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  /** Red borders on every box (Figma: "Verify code · wrong or expired"). */
  error?: boolean;
  autoFocus?: boolean;
  onComplete?: (code: string) => void;
};

/**
 * Six code boxes backed by one hidden TextInput, so paste, SMS autofill
 * (`oneTimeCode` / `sms-otp`) and screen readers all work.
 */
export function OtpInput({ value, onChange, length = 6, error, autoFocus = true, onComplete }: OtpInputProps) {
  const ref = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable onPress={() => ref.current?.focus()} accessible={false} style={styles.row}>
      {Array.from({ length }, (_, i) => {
        const digit = value[i];
        const isActive = focused && i === Math.min(value.length, length - 1) && !error;
        const filled = !!digit;
        return (
          <View
            key={i}
            style={[
              styles.box,
              error
                ? styles.boxError
                : isActive
                  ? styles.boxActive
                  : filled
                    ? styles.boxFilled
                    : styles.boxEmpty,
            ]}>
            {digit ? (
              <Text variant="h5" weight="bold" style={{ color: colors.heading }}>
                {digit}
              </Text>
            ) : isActive ? (
              <View style={styles.caret} />
            ) : null}
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => {
          const code = t.replace(/\D/g, '').slice(0, length);
          onChange(code);
          if (code.length === length) onComplete?.(code);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        accessibilityLabel={`${length}-digit code`}
        accessibilityHint="Type the code we sent you"
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  box: { width: 48, height: 58, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  boxFilled: { backgroundColor: colors.primarySoft, borderColor: colors.primaryTint },
  boxActive: { backgroundColor: colors.background, borderColor: colors.primary, borderWidth: 2 },
  boxEmpty: { backgroundColor: colors.background, borderColor: colors.border },
  boxError: { backgroundColor: colors.background, borderColor: colors.danger, borderWidth: 2 },
  caret: { width: 2, height: 24, backgroundColor: colors.primary },
  hidden: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    ...typeScale.label2,
    fontFamily: fontFamily.regular,
  },
});
