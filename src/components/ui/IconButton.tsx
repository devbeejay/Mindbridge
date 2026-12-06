import { useTheme } from '@/theme';

import { renderIcon, Touchable, type IconSlot, type TouchableProps } from './primitives';

export type IconButtonVariant = 'outline' | 'ghost' | 'soft';

export type IconButtonProps = Omit<TouchableProps, 'children' | 'style' | 'accessibilityLabel'> & {
  icon: IconSlot;
  /** Spoken name. Required: an icon alone says nothing to a screen reader. */
  accessibilityLabel: string;
  /** outline = round with a light edge (Back), ghost = no edge, soft = green-soft disc. */
  variant?: IconButtonVariant;
  /** Visual size. The touch area never drops under 48. */
  size?: number;
  /** Colour for named icons. */
  color?: string;
};

/** Round icon-only button: back, close, play, pause. */
export function IconButton({ icon, variant = 'outline', size, color, disabled, ...rest }: IconButtonProps) {
  const t = useTheme();
  const s = Math.max(size ?? t.sizes.tapMin, t.sizes.tapMin);
  return (
    <Touchable
      accessibilityRole="button"
      radius={s / 2}
      disabled={disabled}
      hitSlop={4}
      style={{
        width: s,
        height: s,
        borderRadius: s / 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: variant === 'outline' ? t.sizes.hairline : 0,
        borderColor: t.colors.border,
        backgroundColor: disabled ? t.colors.disabledBg : variant === 'soft' ? t.colors.greenSoft : 'transparent',
      }}
      {...rest}>
      {renderIcon(icon, disabled ? t.colors.inkMuted : (color ?? t.colors.ink), t.sizes.iconSm)}
    </Touchable>
  );
}
