import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { useTheme } from '@/theme';

import { Touchable } from './primitives';
import { Text } from './Text';

/** The 24dp box on its own (for rows that draw their own label). Decorative. */
export function CheckboxIndicator({
  checked,
  disabled = false,
  error = false,
}: {
  checked: boolean;
  disabled?: boolean;
  error?: boolean;
}) {
  const t = useTheme();
  const c = t.colors;
  const fill = disabled ? c.disabledBg : checked ? c.green700 : c.surface;
  const edge = disabled ? c.border : error ? c.danger : checked ? c.green700 : c.borderStrong;
  return (
    <View
      aria-hidden
      style={[
        styles.box,
        {
          width: t.sizes.indicator,
          height: t.sizes.indicator,
          borderRadius: t.radii.sm,
          borderWidth: t.sizes.focusRing,
          borderColor: edge,
          backgroundColor: fill,
        },
      ]}>
      {checked && <FlowIcon name="check" color={disabled ? c.inkMuted : c.onPrimary} />}
    </View>
  );
}

export type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label. Also the spoken name unless accessibilityLabel is set. */
  label: string;
  /** Optional second line in ink-muted. */
  description?: string;
  /** Extra content under the label, e.g. a link. */
  children?: ReactNode;
  disabled?: boolean;
  /** Danger edge on the box; pair with a FieldMessage. */
  error?: boolean;
  accessibilityLabel?: string;
};

/**
 * Checkbox with its label. The whole row is the target (at least 48 high),
 * Space toggles it on the web, and it is announced as "checked"/"not checked".
 * Consent boxes start unticked.
 */
export function Checkbox({
  checked,
  onChange,
  label,
  description,
  children,
  disabled = false,
  error = false,
  accessibilityLabel,
}: CheckboxProps) {
  const t = useTheme();
  return (
    <Touchable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? (description ? `${label}. ${description}` : label)}
      state={{ checked, disabled }}
      onPress={() => onChange(!checked)}
      radius={t.radii.md}
      style={[styles.row, { gap: t.spacing[3], minHeight: t.sizes.tapMin, paddingVertical: t.spacing[1] }]}>
      <CheckboxIndicator checked={checked} disabled={disabled} error={error} />
      <View style={styles.text}>
        <Text color={disabled ? 'inkMuted' : 'ink'}>{label}</Text>
        {description ? (
          <Text variant="caption" color="inkMuted">
            {description}
          </Text>
        ) : null}
        {children}
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  text: { flex: 1, gap: 2 },
});
