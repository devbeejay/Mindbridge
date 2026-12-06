import { Children, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useLayout } from '@/hooks/useLayout';
import type { DeviceClass } from '@/theme';

type ColumnsProps = {
  /** Columns per device class. Mobile first: anything not given falls back to the smaller class. */
  columns: Partial<Record<DeviceClass, number>> & { mobile: number };
  /** Gap between rows and columns. Defaults to the device gutter. */
  gap?: number;
  /** Keep items in a row the same height (cards). */
  stretch?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * A flexible grid that splits its children into rows of N equal columns.
 * Each cell can shrink to zero width (minWidth 0), so a long word wraps
 * inside its cell instead of pushing the page wider than the screen.
 */
export function Columns({ columns, gap, stretch = true, style, children }: ColumnsProps) {
  const layout = useLayout();
  const count =
    layout.device === 'desktop'
      ? (columns.desktop ?? columns.tablet ?? columns.mobile)
      : layout.device === 'tablet'
        ? (columns.tablet ?? columns.mobile)
        : columns.mobile;
  const space = gap ?? layout.gutter;
  const items = Children.toArray(children).filter(Boolean);

  if (count <= 1) {
    return <View style={[{ gap: space }, style]}>{items}</View>;
  }

  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += count) rows.push(items.slice(i, i + count));

  return (
    <View style={[{ gap: space }, style]}>
      {rows.map((row, r) => (
        <View key={r} style={[styles.row, { gap: space }, !stretch && styles.top]}>
          {row.map((item, c) => (
            <View key={c} style={styles.cell}>
              {item}
            </View>
          ))}
          {/* Pad a short last row so its cells keep the same width as the rows above. */}
          {Array.from({ length: count - row.length }, (_, k) => (
            <View key={`pad-${k}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch' },
  top: { alignItems: 'flex-start' },
  cell: { flex: 1, flexBasis: 0, minWidth: 0 },
});
