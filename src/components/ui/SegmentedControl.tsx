import { View } from 'react-native';

import { useTheme } from '@/theme';

import { Touchable } from './primitives';
import { Text } from './Text';

export type SegmentedOption<T extends string> = { value: T; label: string; accessibilityLabel?: string };

export type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the control, e.g. "Sign in with". */
  accessibilityLabel?: string;
};

/** Segmented control (7 / 30 / 90 days, Phone / Email): sunken track, green-700 selected segment. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const t = useTheme();
  const c = t.colors;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        padding: t.spacing[1],
        borderRadius: t.radii.full,
        backgroundColor: c.surfaceSunken,
        borderWidth: t.mode === 'highContrast' ? t.sizes.hairline : 0,
        borderColor: c.border,
      }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Touchable
            key={o.value}
            accessibilityRole="tab"
            accessibilityLabel={o.accessibilityLabel ?? o.label}
            state={{ selected: active }}
            onPress={() => onChange(o.value)}
            radius={t.radii.full}
            pressedOverlay={!active}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: t.sizes.controlHeight,
              borderRadius: t.radii.full,
              backgroundColor: active ? c.green700 : 'transparent',
            }}>
            <Text variant={active ? 'labelStrong' : 'label'} style={{ color: active ? c.onPrimary : c.inkMuted }}>
              {o.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}
