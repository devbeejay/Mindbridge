import { View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

/** Rule with a word in the middle ("or"). Without a label it is a plain 1dp rule. */
export function Divider({ label }: { label?: string }) {
  const t = useTheme();
  const line = <View style={{ flex: 1, height: t.sizes.hairline, backgroundColor: t.colors.border }} />;
  if (!label) return line;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing[2] }}>
      {line}
      <Text variant="caption" color="inkMuted">
        {label}
      </Text>
      {line}
    </View>
  );
}

/** @deprecated Use Divider with a label. */
export const LabelDivider = ({ label }: { label: string }) => <Divider label={label} />;
