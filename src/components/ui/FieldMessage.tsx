import { StyleSheet, View } from 'react-native';

import { FlowIcon } from '@/components/icons/FlowIcon';
import { useTheme } from '@/theme';

import { Text } from './Text';

export type FieldMessageProps = {
  message: string;
  /** error = danger text with an icon, announced; helper = caption in ink-muted. */
  tone?: 'error' | 'helper';
  nativeID?: string;
};

/**
 * Text under a field. Errors never rely on colour alone: they carry an icon
 * and a sentence that says how to fix the problem, and are announced politely.
 */
export function FieldMessage({ message, tone = 'error', nativeID }: FieldMessageProps) {
  const t = useTheme();
  if (tone === 'helper') {
    return (
      <Text variant="caption" color="inkMuted" nativeID={nativeID}>
        {message}
      </Text>
    );
  }
  return (
    <View
      style={[styles.row, { gap: t.spacing[2] }]}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      nativeID={nativeID}>
      <FlowIcon name="alert" color={t.colors.danger} />
      <Text variant="label" style={[styles.flex, { color: t.colors.danger }]}>
        {message}
      </Text>
    </View>
  );
}

/** @deprecated Use FieldMessage. Kept for existing screens. */
export function InlineError({ message }: { message: string }) {
  return <FieldMessage message={message} tone="error" />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
