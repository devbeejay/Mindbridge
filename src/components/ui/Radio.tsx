import { View } from 'react-native';

import { useTheme } from '@/theme';

/** 24dp radio circle. Decorative: the row around it carries the role and state. */
export function RadioIndicator({
  selected,
  onDark = false,
  disabled = false,
}: {
  selected: boolean;
  onDark?: boolean;
  disabled?: boolean;
}) {
  const t = useTheme();
  const c = t.colors;
  const color = disabled
    ? c.border
    : selected
      ? onDark
        ? c.onPrimary
        : c.green700
      : onDark
        ? c.onDarkMuted
        : c.borderStrong;
  const size = t.sizes.indicator;
  return (
    <View
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: t.sizes.focusRing,
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {selected && (
        <View style={{ width: size / 2.4, height: size / 2.4, borderRadius: size, backgroundColor: color }} />
      )}
    </View>
  );
}
