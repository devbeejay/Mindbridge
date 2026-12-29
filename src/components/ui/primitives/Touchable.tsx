import { forwardRef, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityRole,
  type PressableInstance,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

import { spaceActivates } from '../keyboard';

export type TouchableState = PressableStateCallbackType & {
  focused: boolean;
  /** Mouse pointer is over the control. Set by React Native Web only. */
  hovered?: boolean;
};

/** Selection and busy state, written to both accessibilityState (native) and aria-* (web). */
export type ControlState = {
  checked?: boolean;
  selected?: boolean;
  disabled?: boolean;
  busy?: boolean;
  expanded?: boolean;
};

export type TouchableProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle> | ((state: TouchableState) => StyleProp<ViewStyle>);
  children?: ReactNode | ((state: TouchableState) => ReactNode);
  /** Corner radius of the pressed overlay and focus ring. Match the control's own radius. */
  radius?: number;
  /** Draw the 8% ink overlay while pressed (design system "Pressed"). Turn off when the control changes its own fill. */
  pressedOverlay?: boolean;
  /** The control sits on a dark surface: the focus ring turns mint. */
  onDark?: boolean;
  state?: ControlState;
};

const TOGGLE_ROLES: AccessibilityRole[] = ['checkbox', 'radio', 'switch', 'tab'];

/**
 * The one pressable every interactive component is built on. It gives each
 * control the same interaction states (docs/design-system.md, section 8):
 *
 * - Pressed: an ink overlay at 8% (no opacity, which would lower contrast).
 * - Focused: a 2dp ring 2dp outside the edge. Web draws it with
 *   :focus-visible (WebGlobalStyles); native draws it here for keyboards and
 *   switch access.
 * - Keyboard: Space toggles checkboxes, radios, switches and tabs on the web.
 * - Accessibility state on both native and web.
 */
export const Touchable = forwardRef<PressableInstance, TouchableProps>(function Touchable(
  {
    style,
    children,
    radius = 0,
    pressedOverlay = true,
    onDark = false,
    state,
    disabled,
    accessibilityRole,
    onPress,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const isDisabled = !!(disabled ?? state?.disabled);
  const a11yState = { ...state, disabled: isDisabled };

  const webAria =
    Platform.OS === 'web'
      ? {
          'aria-checked': state?.checked,
          'aria-selected': accessibilityRole === 'tab' ? state?.selected : undefined,
          'aria-busy': state?.busy,
          'aria-expanded': state?.expanded,
          dataSet: onDark ? { ondark: 'true' } : undefined,
        }
      : {};

  const keyboard =
    accessibilityRole && TOGGLE_ROLES.includes(accessibilityRole) && onPress && !isDisabled
      ? spaceActivates(() => onPress(undefined as never))
      : {};

  return (
    <Pressable
      ref={ref}
      accessibilityRole={accessibilityRole}
      accessibilityState={a11yState}
      disabled={isDisabled}
      onPress={onPress}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      {...keyboard}
      {...webAria}
      {...rest}
      style={(s) => (typeof style === 'function' ? style({ ...s, focused }) : style)}>
      {(s) => (
        <>
          {typeof children === 'function' ? children({ ...s, focused }) : children}
          {pressedOverlay && s.pressed && !isDisabled && (
            <View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.pressedOverlay, borderRadius: radius }]}
            />
          )}
          {focused && Platform.OS !== 'web' && (
            <View
              pointerEvents="none"
              style={[
                styles.ring,
                {
                  borderColor: onDark ? theme.colors.focusOnDark : theme.colors.focus,
                  borderWidth: theme.sizes.focusRing,
                  borderRadius: radius + RING_OFFSET,
                },
              ]}
            />
          )}
        </>
      )}
    </Pressable>
  );
});

const RING_OFFSET = 4; // 2dp gap + 2dp ring
const styles = StyleSheet.create({
  ring: { position: 'absolute', top: -RING_OFFSET, left: -RING_OFFSET, right: -RING_OFFSET, bottom: -RING_OFFSET },
});
