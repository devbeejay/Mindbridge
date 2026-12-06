import { forwardRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';
import { spaceActivates, Text } from '@/components/ui';
import { colors, fontFamily, minTapTarget, radius, space, typeScale } from '@/theme';

/* -------------------------------------------------------------------------- */
/* Wordmark                                                                   */
/* -------------------------------------------------------------------------- */

/** Logo tile plus "MindBridge" in Fraunces Bold, as in the Sign up header. */
export function Wordmark() {
  return (
    <View style={styles.wordmark} accessible accessibilityRole="header" accessibilityLabel="MindBridge">
      <FlowIcon name="logo" />
      <Text style={styles.wordmarkText}>MindBridge</Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Text field                                                                 */
/* -------------------------------------------------------------------------- */

type TextFieldProps = TextInputProps & {
  label: string;
  icon?: FlowIconName;
  error?: string;
};

/** Labelled input (Figma: 52px, 16px radius, 2px green border when focused). */
export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, icon, error, onFocus, onBlur, style, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  return (
    <View style={styles.field}>
      {/* Figma: label-3 (12px) medium; raised to the 16sp floor. */}
      <Text variant="label3" weight="medium" style={{ color: colors.heading }}>
        {label}
      </Text>
      <View style={[styles.input, { borderColor, borderWidth: focused || error ? 2 : 1 }]}>
        {icon && <FlowIcon name={icon} />}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          style={[styles.inputText, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
      </View>
      {error ? <InlineError message={error} /> : null}
    </View>
  );
});

export function InlineError({ message }: { message: string }) {
  return (
    <View style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <FlowIcon name="alert" />
      <Text variant="label2" weight="medium" style={styles.errorText}>
        {message}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Notes and banners                                                          */
/* -------------------------------------------------------------------------- */

type NoteTone = 'brand' | 'neutral' | 'warning';

const noteTones: Record<NoteTone, { bg: string; text: string }> = {
  brand: { bg: colors.primarySoft, text: colors.heading },
  neutral: { bg: colors.surfaceMuted, text: colors.heading },
  warning: { bg: colors.helpBackground, text: colors.helpText },
};

/** Soft panel with an icon and a sentence (Figma: "Note" and "Banner"). */
export function Note({
  icon,
  tone = 'brand',
  children,
  onPress,
}: {
  icon: FlowIconName;
  tone?: NoteTone;
  children: string;
  onPress?: () => void;
}) {
  const t = noteTones[tone];
  const content = (
    <>
      <FlowIcon name={icon} />
      {/* Figma: 13px; raised to the 16sp floor. */}
      <Text variant="body3" style={[styles.noteText, { color: t.text }]}>
        {children}
      </Text>
    </>
  );
  const style: ViewStyle = { ...styles.note, backgroundColor: t.bg };
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [style, pressed && { opacity: 0.8 }]}>
        {content}
      </Pressable>
    );
  }
  return <View style={style}>{content}</View>;
}

/* -------------------------------------------------------------------------- */
/* Checkbox                                                                   */
/* -------------------------------------------------------------------------- */

export function CheckboxBox({ checked }: { checked: boolean }) {
  return (
    <View style={[styles.checkbox, checked ? styles.checkboxOn : styles.checkboxOff]}>
      {checked && <FlowIcon name="check" />}
    </View>
  );
}

/** Checkbox with a label to its right (Figma: Guardian consent "Confirm"). */
export function CheckboxRow({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      aria-checked={checked}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      {...spaceActivates(() => onChange(!checked))}
      style={styles.checkRow}>
      <CheckboxBox checked={checked} />
      <Text variant="body3" style={[styles.flex1, { color: colors.heading }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Radio choice card                                                          */
/* -------------------------------------------------------------------------- */

export function Radio({ selected, onDark }: { selected: boolean; onDark?: boolean }) {
  if (selected) {
    const c = onDark ? colors.textOnPrimary : colors.primary;
    return (
      <View style={[styles.radio, { borderColor: c }]}>
        <View style={[styles.radioDot, { backgroundColor: c }]} />
      </View>
    );
  }
  return <View style={[styles.radio, { borderColor: colors.placeholder }]} />;
}

type ChoiceCardProps = {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  /** Optional round icon on the left (User type). */
  icon?: FlowIconName;
};

/** Selectable card used for Age check and User type. Selected = dark green. */
export function ChoiceCard({ title, subtitle, selected, onPress, icon }: ChoiceCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      aria-checked={selected}
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      {...spaceActivates(onPress)}
      style={({ pressed }) => [
        styles.choice,
        selected ? styles.choiceOn : styles.choiceOff,
        pressed && !selected && { backgroundColor: colors.primarySoft },
      ]}>
      {icon && (
        <View style={[styles.choiceIcon, { backgroundColor: selected ? colors.primaryOnDark : 'rgba(201,201,201,0.3)' }]}>
          <FlowIcon name={icon} color={selected ? colors.textOnPrimary : colors.heading} />
        </View>
      )}
      <View style={styles.choiceText}>
        <Text
          variant={icon ? 'h6' : 'label1'}
          weight="semiBold"
          style={{ color: selected ? colors.textOnPrimary : colors.heading }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="label2" style={{ color: selected ? colors.primaryTintText : colors.textMuted }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Radio selected={selected} onDark={selected} />
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* List row                                                                   */
/* -------------------------------------------------------------------------- */

type ListRowProps = {
  icon: FlowIconName;
  title: string;
  subtitle: string;
  onPress?: () => void;
  /** help = amber "Need help" row; locked = greyed out and not tappable. */
  tone?: 'default' | 'help' | 'locked';
};

/** Row with icon tile, two lines of text and a chevron (Figma: Row/...). */
export function ListRow({ icon, title, subtitle, onPress, tone = 'default' }: ListRowProps) {
  const locked = tone === 'locked';
  const rowStyle =
    tone === 'help' ? styles.rowHelp : locked ? styles.rowLocked : styles.rowDefault;
  const tileBg = tone === 'help' ? colors.background : locked ? colors.tileMuted : colors.primarySoft;
  const titleColor = locked ? colors.textMuted : colors.text;
  return (
    <Pressable
      accessibilityRole={locked ? 'text' : 'button'}
      accessibilityLabel={locked ? `${title}. Locked. ${subtitle}` : `${title}. ${subtitle}`}
      accessibilityState={{ disabled: locked }}
      disabled={locked || !onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, rowStyle, pressed && { opacity: 0.85 }]}>
      <View style={[styles.rowTile, { backgroundColor: tileBg }]}>
        <FlowIcon name={locked ? 'lock' : icon} size={22} color={locked ? colors.textMuted : undefined} />
      </View>
      <View style={styles.flex1}>
        <Text variant="label1" weight="semiBold" style={{ color: titleColor }}>
          {title}
        </Text>
        <Text variant="label2" color="textMuted">
          {subtitle}
        </Text>
      </View>
      {!locked && <FlowIcon name="chevronRight" />}
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Segmented control                                                          */
/* -------------------------------------------------------------------------- */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            aria-selected={active}
            onPress={() => onChange(o.value)}
            {...spaceActivates(() => onChange(o.value))}
            style={[styles.segment, active && { backgroundColor: colors.primary }]}>
            <Text variant="label2" weight="medium" style={{ color: active ? colors.textOnPrimary : colors.textMuted }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Divider with label                                                         */
/* -------------------------------------------------------------------------- */

export function LabelDivider({ label }: { label: string }) {
  return (
    <View style={styles.divider}>
      <View style={styles.dividerLine} />
      <Text variant="label3" style={{ color: colors.textSubtle }}>
        {label}
      </Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Hero panel                                                                 */
/* -------------------------------------------------------------------------- */

/** Soft green panel with a round badge in the middle (Guardian, Waiting, Under 16). */
export function HeroBadge({
  icon,
  badge = 'solid',
  height = 120,
  tone = 'brand',
}: {
  icon: FlowIconName;
  /** solid = dark green circle, tint = light mint circle, none = icon only. */
  badge?: 'solid' | 'tint' | 'none';
  height?: number;
  tone?: 'brand' | 'warning' | 'danger';
}) {
  const bg = tone === 'warning' ? colors.helpBackground : tone === 'danger' ? colors.dangerSoft : colors.primarySoft;
  return (
    <View style={[styles.hero, { height, backgroundColor: bg }]} aria-hidden>
      {badge === 'none' ? (
        <FlowIcon name={icon} />
      ) : (
        <View
          style={[
            styles.heroBadge,
            badge === 'solid'
              ? { backgroundColor: colors.primary, width: 56, height: 56 }
              : { backgroundColor: colors.primaryTint, width: 64, height: 64 },
          ]}>
          <FlowIcon name={icon} />
        </View>
      )}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

export function Card({ children, padded = false }: { children: ReactNode; padded?: boolean }) {
  return <View style={[styles.card, padded && styles.cardPadded]}>{children}</View>;
}

export function CardDivider() {
  return <View style={styles.cardDivider} />;
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordmarkText: { fontFamily: 'Fraunces_700Bold', fontSize: 16, lineHeight: 22, color: colors.primary },

  field: { gap: 6 },
  input: {
    minHeight: 52,
    borderRadius: radius['2xl'],
    paddingHorizontal: space.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
  },
  inputText: {
    flex: 1,
    ...typeScale.label2,
    fontFamily: fontFamily.regular,
    color: colors.text,
    paddingVertical: space.sm,
    outlineWidth: 0, // web: the box border already shows focus
  },
  error: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  errorText: { flex: 1, color: colors.danger },

  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: radius['2xl'] },
  noteText: { flex: 1 },

  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxOff: { backgroundColor: colors.background, borderColor: colors.placeholder },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, minHeight: minTapTarget },

  radio: { width: 22, height: 22, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: radius.full },

  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: 18,
    paddingVertical: space.base,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    minHeight: 56,
  },
  choiceOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  choiceOff: { backgroundColor: colors.background, borderColor: colors.border },
  choiceIcon: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  choiceText: { flex: 1, gap: 3 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius['2xl'], borderWidth: 1 },
  rowDefault: { backgroundColor: colors.background, borderColor: colors.border },
  rowHelp: { backgroundColor: colors.helpBackground, borderColor: colors.helpBorder },
  rowLocked: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  rowTile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  segmented: {
    flexDirection: 'row',
    minHeight: minTapTarget + 8,
    padding: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, minHeight: minTapTarget },

  divider: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },

  hero: { borderRadius: radius['3xl'], alignItems: 'center', justifyContent: 'center' },
  heroBadge: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },

  card: { borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, overflow: 'hidden' },
  cardPadded: { padding: 18, gap: 18 },
  cardDivider: { height: 1, backgroundColor: colors.border },
});
