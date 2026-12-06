import { Platform } from 'react-native';

type KeyEventLike = { nativeEvent: { key: string }; preventDefault?: () => void };

/**
 * Web keyboard support for checkboxes, radios and switches built from
 * Pressable. react-native-web only activates Pressable with Space when its
 * role is "button", but WAI-ARIA expects Space to toggle these controls too
 * (Enter already works). Spread the result onto the Pressable.
 */
export function spaceActivates(onPress: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (e: KeyEventLike) => {
      if (e.nativeEvent.key === ' ' || e.nativeEvent.key === 'Spacebar') {
        e.preventDefault?.(); // stop the page from scrolling
        onPress();
      }
    },
  };
}
