import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme, type Theme } from '@/theme';

import { renderIcon, Touchable, type IconSlot } from './primitives';
import { Text } from './Text';

export type NoteTone = 'brand' | 'success' | 'neutral' | 'warning' | 'danger';

export type NoteProps = {
  /** Leading icon. Status notes always pair the icon with words. */
  icon?: IconSlot;
  /**
   * brand / success = green-soft ("Saved at 9:41"), neutral = sunken (tips,
   * offline), warning = amber (no connection), danger = danger-soft (errors).
   */
  tone?: NoteTone;
  children: ReactNode;
  /** Short action at the end, e.g. "Add detail". Makes the whole note one button. */
  actionLabel?: string;
  /** Makes the whole note one button. */
  onPress?: () => void;
  /** Spoken name when pressable. Defaults to the text and action. */
  accessibilityLabel?: string;
  /** Announce changes without moving focus ("Saved", "Offline"). */
  live?: boolean;
};

export function noteColors(tone: NoteTone, t: Theme) {
  const c = t.colors;
  switch (tone) {
    case 'neutral':
      return { bg: c.surfaceSunken, text: c.ink, icon: c.inkMuted };
    case 'warning':
      return { bg: c.helpBg, text: c.helpInk, icon: c.helpIcon };
    case 'danger':
      return { bg: c.dangerSoft, text: c.danger, icon: c.danger };
    default:
      return { bg: c.greenSoft, text: c.pine, icon: c.green700 };
  }
}

/**
 * Soft panel with an icon and a sentence (Figma "Note", "Banner" and the
 * "Saved at" toast). In high contrast the panel gets a visible edge.
 */
export function Note({
  icon,
  tone = 'brand',
  children,
  actionLabel,
  onPress,
  accessibilityLabel,
  live = false,
}: NoteProps) {
  const t = useTheme();
  const col = noteColors(tone, t);
  const box = [
    styles.note,
    {
      gap: t.spacing[3],
      padding: t.spacing[4] - 2,
      minHeight: onPress ? t.sizes.tapMin : undefined,
      borderRadius: t.radii.lg,
      backgroundColor: col.bg,
      borderWidth: t.mode === 'highContrast' ? t.sizes.hairline : 0,
      borderColor: t.colors.border,
    },
  ];
  const body = (
    <>
      {icon ? <View aria-hidden>{renderIcon(icon, col.icon, t.sizes.iconSm)}</View> : null}
      <Text variant="caption" style={[styles.flex, { color: col.text }]}>
        {children}
      </Text>
      {actionLabel ? (
        <Text variant="labelStrong" style={{ color: tone === 'danger' ? col.text : t.colors.green700 }}>
          {actionLabel}
        </Text>
      ) : null}
    </>
  );

  if (onPress) {
    const spoken =
      accessibilityLabel ??
      (typeof children === 'string' ? [children, actionLabel].filter(Boolean).join('. ') : actionLabel);
    return (
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={spoken}
        onPress={onPress}
        radius={t.radii.lg}
        style={box}>
        {body}
      </Touchable>
    );
  }
  return (
    <View style={box} accessibilityLiveRegion={live ? 'polite' : undefined} aria-live={live ? 'polite' : undefined}>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
