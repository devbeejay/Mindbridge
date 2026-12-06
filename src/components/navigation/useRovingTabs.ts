import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';

/** Anything focusable: a native view on iOS and Android, an element on the web. */
type Focusable = { focus?: () => void } | null;

type KeyEventLike = { nativeEvent: { key: string }; preventDefault?: () => void };

/**
 * Keyboard support for the tab list on the web, following the WAI-ARIA tabs
 * pattern: Tab moves into the list and out again, the arrow keys move between
 * tabs, Home and End jump to the ends, and Enter or Space opens the tab.
 * Only the active tab is in the Tab order (roving tabindex), so keyboard users
 * pass the whole nav with one key press.
 */
export function useRovingTabs(keys: string[], activeKey: string) {
  const refs = useRef<Record<string, Focusable>>({});

  const setRef = useCallback(
    (key: string) => (node: object | null) => {
      refs.current[key] = node as Focusable;
    },
    [],
  );

  const onKeyDown = useCallback(
    (event: KeyEventLike) => {
      if (Platform.OS !== 'web') return;
      const focusedKey = keys.find((k) => {
        const node = refs.current[k] as unknown as HTMLElement | null;
        return node != null && typeof document !== 'undefined' && document.activeElement === node;
      });
      const from = keys.indexOf(focusedKey ?? activeKey);
      let to = -1;
      switch (event.nativeEvent.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          to = (from + 1) % keys.length;
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          to = (from - 1 + keys.length) % keys.length;
          break;
        case 'Home':
          to = 0;
          break;
        case 'End':
          to = keys.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault?.();
      refs.current[keys[to]]?.focus?.();
    },
    [keys, activeKey],
  );

  /** Only the active tab takes part in the Tab order. */
  const tabIndexFor = (key: string): 0 | -1 => (key === activeKey ? 0 : -1);

  return { setRef, onKeyDown, tabIndexFor };
}
