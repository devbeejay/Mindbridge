import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { getLayout, type Layout } from '@/theme/layout';

/**
 * Responsive layout for the current window. Re-renders when the window is
 * resized, a phone rotates, or a foldable opens.
 */
export function useLayout(): Layout {
  const { width } = useWindowDimensions();
  return useMemo(() => getLayout(width), [width]);
}
