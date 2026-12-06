import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Touchable } from './primitives';
import { Text } from './Text';

/**
 * Switch track and thumb (52 x 32). Drawn with views on every platform so it
 * looks the same everywhere and leaves one focus stop per row. Decorative:
 * the row around it is the control.
 */
export function SwitchIndicator({ value, disabled = false }: { value: boolean; disabled?: boolean }) {
  const t = useTheme();
  const c = t.colors;
  return (
    <View
      aria-hidden
      style={[
        styles.track,
        {
          borderRadius: t.radii.full,
          borderWidth: t.sizes.focusRing,
          borderColor: disabled ? c.border : value ? c.green700 : c.borderStrong,
          backgroundColor: disabled ? c.disabledBg : value ? c.green700 : c.surface,
          alignItems: value ? 'flex-end' : 'flex-start',
        },
      ]}>
      <View
        style={[
          styles.thumb,
          {
            backgroundColor: disabled ? c.border : value ? c.onPrimary : c.borderStrong,
            width: value ? 24 : 16,
            height: value ? 24 : 16,
          },
        ]}
      />
    </View>
  );
}

export type SwitchRowProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  title: string;
  description?: string;
  disabled?: boolean;
  /** Spoken name. Defaults to title and description. */
  accessibilityLabel?: string;
};

/** A row whose whole area toggles the switch. The label carries the meaning. */
export function SwitchRow({
  value,
  onValueChange,
  title,
  description,
  disabled = false,
  accessibilityLabel,
}: SwitchRowProps) {
  const t = useTheme();
  return (
    <Touchable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? (description ? `${title}. ${description}` : title)}
      state={{ checked: value, disabled }}
      onPress={() => onValueChange(!value)}
      style={[styles.row, { gap: t.spacing[3], padding: t.spacing[4], minHeight: t.sizes.tapMin }]}>
      <View style={styles.text}>
        <Text variant="labelStrong" color={disabled ? 'inkMuted' : 'pine'}>
          {title}
        </Text>
        {description ? (
          <Text variant="caption" color="inkMuted">
            {description}
          </Text>
        ) : null}
      </View>
      <SwitchIndicator value={value} disabled={disabled} />
    </Touchable>
  );
}

/** @deprecated Use SwitchIndicator. */
export function RowSwitch({ value }: { value: boolean; onValueChange?: (v: boolean) => void }) {
  return <SwitchIndicator value={value} />;
}

const styles = StyleSheet.create({
  track: { width: 52, height: 32, justifyContent: 'center', paddingHorizontal: 2 },
  thumb: { borderRadius: 999, marginHorizontal: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1, gap: 2 },
});
