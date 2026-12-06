import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type SpacingKey } from '@/theme';

export type SelectGroupProps = {
  /** Spoken name of the group, e.g. the question it answers. */
  label: string;
  /** true for checkbox chips (any number); false for radio choices (one). */
  multiple?: boolean;
  /** stack = one per line (choice cards), wrap = a flowing row (chips). */
  layout?: 'stack' | 'wrap';
  gap?: SpacingKey;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Groups ChoiceCards or Chips so screen readers announce them as one set. */
export function SelectGroup({ label, multiple = false, layout = 'stack', gap, style, children }: SelectGroupProps) {
  const t = useTheme();
  return (
    <View
      accessibilityRole={multiple ? undefined : 'radiogroup'}
      role={multiple ? 'group' : 'radiogroup'}
      accessibilityLabel={label}
      style={[
        layout === 'wrap' ? { flexDirection: 'row', flexWrap: 'wrap' } : null,
        { gap: t.spacing[gap ?? (layout === 'wrap' ? 2 : 3)] },
        style,
      ]}>
      {children}
    </View>
  );
}
