import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { renderIcon, Touchable, type IconSlot } from './primitives';
import { RadioIndicator } from './Radio';
import { Text } from './Text';

export type ChoiceCardProps = {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  /** Optional icon disc on the left (User type). */
  icon?: IconSlot;
  disabled?: boolean;
};

/**
 * Selectable card for single choices (Age check, User type). Selected is a
 * green-700 fill with a filled radio, so it differs in shape, not only colour.
 * Put several in a SelectGroup.
 */
export function ChoiceCard({ title, subtitle, selected, onPress, icon, disabled = false }: ChoiceCardProps) {
  const t = useTheme();
  const c = t.colors;
  return (
    <Touchable
      accessibilityRole="radio"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      state={{ checked: selected, selected, disabled }}
      onPress={onPress}
      radius={t.radii.lg}
      onDark={selected}
      style={[
        styles.card,
        {
          gap: t.spacing[3],
          paddingHorizontal: t.spacing[4],
          paddingVertical: t.spacing[4],
          borderRadius: t.radii.lg,
          borderWidth: t.sizes.hairline,
          minHeight: t.sizes.controlHeightLg,
          backgroundColor: disabled ? c.disabledBg : selected ? c.green700 : c.surface,
          borderColor: selected ? c.green700 : c.border,
        },
      ]}>
      {icon && (
        <View
          style={[
            styles.disc,
            {
              width: t.sizes.iconDisc + 4,
              height: t.sizes.iconDisc + 4,
              backgroundColor: selected ? c.green600 : c.surfaceSunken,
            },
          ]}>
          {renderIcon(icon, selected ? c.onPrimary : c.pine, t.sizes.iconSm)}
        </View>
      )}
      <View style={styles.text}>
        <Text variant={icon ? 'title2' : 'labelStrong'} style={{ color: selected ? c.onPrimary : c.pine }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" style={{ color: selected ? c.mint : c.inkMuted }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <RadioIndicator selected={selected} onDark={selected} disabled={disabled} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center' },
  disc: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
