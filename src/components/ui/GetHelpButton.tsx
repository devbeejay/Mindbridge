import { router } from 'expo-router';

import { Icon } from '@/components/icons/Icon';
import { useTheme } from '@/theme';

import { Touchable, type TouchableProps } from './primitives';
import { Text } from './Text';

export type GetHelpButtonProps = Omit<TouchableProps, 'children' | 'style'> & {
  label?: string;
  /** Floating over scrolling content (tab screens): adds the float shadow. */
  floating?: boolean;
};

/**
 * "Get help" pill (Figma 465:1507). Same label and place on every main screen,
 * and it works offline: by default it only opens the local Need help route.
 */
export function GetHelpButton({ label = 'Get help', floating = false, onPress, ...rest }: GetHelpButtonProps) {
  const t = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens crisis support and helplines"
      onPress={onPress ?? (() => router.push('/need-help'))}
      hitSlop={4}
      radius={t.radii.full}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: t.spacing[2],
          minHeight: t.sizes.tapMin,
          paddingHorizontal: t.spacing[4],
          borderRadius: t.radii.full,
          backgroundColor: t.colors.helpBg,
          borderColor: t.colors.helpBorder,
          borderWidth: t.sizes.strokeStrong,
        },
        floating && t.elevation.float,
      ]}
      {...rest}>
      <Icon name="heart" color={t.colors.helpIcon} />
      <Text variant="labelStrong" style={{ color: t.colors.helpInk }}>
        {label}
      </Text>
    </Touchable>
  );
}
