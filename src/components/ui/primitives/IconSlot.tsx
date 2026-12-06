import { isValidElement, type ReactElement } from 'react';

import { FlowIcon, type FlowIconName } from '@/components/icons/FlowIcon';

/** An icon from the Figma set by name, or any element you draw yourself. */
export type IconSlot = FlowIconName | ReactElement;

/** Render an icon slot. Named icons take the given colour and size; elements are passed through as they are. */
export function renderIcon(icon: IconSlot | undefined, color?: string, size?: number) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return <FlowIcon name={icon as FlowIconName} color={color} size={size} />;
}
