import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type View } from 'react-native';

/**
 * Moves screen-reader focus to an element when the screen opens (Figma a11y
 * note: after a mood tap, focus goes to the "Okay. Saved." heading).
 */
export function useFocusOnMount() {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      if (!ref.current) return;
      if (Platform.OS === 'web') {
        // findNodeHandle does not exist on web; the ref is the DOM element.
        (ref.current as unknown as { focus?: () => void }).focus?.();
        return;
      }
      const tag = findNodeHandle(ref.current);
      if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
    }, 300);
    return () => clearTimeout(t);
  }, []);
  return ref;
}
