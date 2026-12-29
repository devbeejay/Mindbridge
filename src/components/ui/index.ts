/**
 * MindBridge component library. Usage docs: ./README.md.
 * Every component reads the active theme (useTheme), so it follows high contrast.
 */

// Primitives
export { Touchable, renderIcon, useDelayedFlag } from './primitives';
export type { ControlState, IconSlot, TouchableProps, TouchableState } from './primitives';
export { Text } from './Text';
export type { TextProps, TextVariant } from './Text';
export { spaceActivates } from './keyboard';

// Actions
export { APPLE_BLACK, Button, buttonVariantStyle } from './Button';
export type { ButtonProps, ButtonSize, ButtonVariant } from './Button';
export { IconButton } from './IconButton';
export type { IconButtonProps, IconButtonVariant } from './IconButton';
export { GetHelpButton } from './GetHelpButton';
export type { GetHelpButtonProps } from './GetHelpButton';

// Forms
export { TextField } from './TextField';
export { webFocusRing } from './webFocusRing';
export type { TextFieldProps } from './TextField';
export { OtpInput, sanitizeCode } from './OtpInput';
export type { OtpInputProps } from './OtpInput';
export { FieldMessage, InlineError } from './FieldMessage';
export type { FieldMessageProps } from './FieldMessage';
export { Checkbox, CheckboxIndicator } from './Checkbox';
export type { CheckboxProps } from './Checkbox';
export { RadioIndicator } from './Radio';
export { SwitchIndicator, SwitchRow, RowSwitch } from './Switch';
export type { SwitchRowProps } from './Switch';
export { ChoiceCard } from './ChoiceCard';
export type { ChoiceCardProps } from './ChoiceCard';
export { Chip } from './Chip';
export type { ChipProps } from './Chip';
export { SelectGroup } from './SelectGroup';
export type { SelectGroupProps } from './SelectGroup';
export { SegmentedControl } from './SegmentedControl';
export type { SegmentedControlProps, SegmentedOption } from './SegmentedControl';

// Content and feedback
export { Card, CardDivider, cardColors } from './Card';
export type { CardProps, CardVariant } from './Card';
export { ListRow } from './ListRow';
export type { ListRowProps, ListRowTone } from './ListRow';
export { Note, noteColors } from './Note';
export type { NoteProps, NoteTone } from './Note';
export { Tag } from './Tag';
export type { TagProps, TagTone } from './Tag';
export { ProgressDots } from './ProgressDots';
export type { ProgressDotsProps } from './ProgressDots';
export { Divider, LabelDivider } from './Divider';
export { HeroBadge } from './HeroBadge';
export type { HeroBadgeProps } from './HeroBadge';
