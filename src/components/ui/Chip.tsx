import { StyleSheet } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { useTheme } from '@/theme';

import { Touchable } from './primitives';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** radio = one of a set (default), checkbox = any number. */
  role?: 'radio' | 'checkbox';
  disabled?: boolean;
  /** Share the row with its siblings and wrap under 88 wide (default). Off = hug the label. */
  fill?: boolean;
};

/**
 * Choice chip (design system "Chips"): 48 high pill, 1dp border-strong.
 * Selected is a green-700 fill with a check icon, so selection is not shown by
 * colour alone. Long labels wrap instead of clipping.
 */
export function Chip({ label, selected, onPress, role = 'radio', disabled = false, fill = true }: ChipProps) {
  const t = useTheme();
  const c = t.colors;
  return (
    <Touchable
      accessibilityRole={role}
      accessibilityLabel={label}
      state={role === 'radio' ? { selected, checked: selected, disabled } : { checked: selected, disabled }}
      onPress={onPress}
      radius={t.radii.full}
      style={[
        styles.chip,
        fill && styles.fill,
        {
          minHeight: t.sizes.controlHeight,
          paddingHorizontal: t.spacing[3],
          gap: t.spacing[1],
          borderRadius: t.radii.full,
          backgroundColor: disabled ? c.disabledBg : selected ? c.green700 : c.surface,
          borderWidth: selected ? 0 : t.sizes.hairline,
          borderColor: c.borderStrong,
        },
      ]}>
      {selected && <FlowIcon name="check" color={c.onPrimary} />}
      <Text variant="label" style={[styles.label, { color: disabled ? c.inkMuted : selected ? c.onPrimary : c.ink }]}>
        {label}
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fill: { flexGrow: 1, flexBasis: 0, minWidth: 88 },
  label: { textAlign: 'center', flexShrink: 1 },
});
