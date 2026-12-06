import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useLayout } from '@/hooks/useLayout';

type ContentColumnProps = {
  /**
   * reading: one column, at most 560 of content (forms, steps, text).
   * wide: up to 1040 on desktop for screens with two columns (Today).
   */
  size?: 'reading' | 'wide';
  /** Grow to fill the parent's height (for screens with a pinned footer). */
  grow?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * Centres screen content and applies the side margin for the device class.
 * Fluid below the max width, so it never causes horizontal scrolling.
 */
export function ContentColumn({ size = 'reading', grow, style, children }: ContentColumnProps) {
  const layout = useLayout();
  const maxWidth = size === 'wide' ? layout.wideWidth : layout.readingWidth;
  return (
    <View style={[styles.column, { maxWidth, paddingHorizontal: layout.margin }, grow && styles.grow, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: '100%', alignSelf: 'center', minWidth: 0 },
  grow: { flexGrow: 1 },
});
