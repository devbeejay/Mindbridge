import { View } from 'react-native';

import { useTheme } from '@/theme';

import { renderIcon, type IconSlot } from './primitives';

export type HeroBadgeProps = {
  icon: IconSlot;
  /** solid = green-700 disc, tint = mint disc, none = icon only. */
  badge?: 'solid' | 'tint' | 'none';
  /** Panel height. Default 120. */
  height?: number;
  tone?: 'brand' | 'warning' | 'danger';
};

/** Decorative panel with a round badge (Guardian, Waiting, Under 16). Hidden from screen readers. */
export function HeroBadge({ icon, badge = 'solid', height = 120, tone = 'brand' }: HeroBadgeProps) {
  const t = useTheme();
  const c = t.colors;
  const bg = tone === 'warning' ? c.helpBg : tone === 'danger' ? c.dangerSoft : c.greenSoft;
  const disc = badge === 'solid' ? 56 : 64;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ height, borderRadius: t.radii.xl, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      {badge === 'none' ? (
        renderIcon(icon)
      ) : (
        <View
          style={{
            width: disc,
            height: disc,
            borderRadius: disc / 2,
            backgroundColor: badge === 'solid' ? c.green700 : c.mint,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {renderIcon(icon)}
        </View>
      )}
    </View>
  );
}
