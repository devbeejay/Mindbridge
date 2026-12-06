import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

/**
 * Icons exported as SVG from Figma Flow 6 (Reminders, offline and sync,
 * section 434:1064). Kept here rather than in FlowIcon so parallel flows do
 * not edit the same file; they can move into FlowIcon later.
 */
const svgs = {
  moon: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 2.25C8.1049 3.14511 7.60203 4.35913 7.60203 5.625C7.60203 6.89087 8.1049 8.10489 9 9C9.89511 9.89511 11.1091 10.398 12.375 10.398C13.6409 10.398 14.8549 9.89511 15.75 9C15.75 10.335 15.3541 11.6401 14.6124 12.7501C13.8707 13.8601 12.8165 14.7253 11.5831 15.2362C10.3497 15.7471 8.99252 15.8808 7.68314 15.6203C6.37377 15.3599 5.17104 14.717 4.22703 13.773C3.28303 12.829 2.64015 11.6262 2.3797 10.3169C2.11925 9.00749 2.25292 7.65029 2.76382 6.41689C3.27471 5.18349 4.13987 4.12928 5.2499 3.38758C6.35994 2.64588 7.66498 2.25 9 2.25Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#0C5941"/></svg>`,
  bell: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 6C4.5 4.80653 4.97411 3.66193 5.81802 2.81802C6.66193 1.97411 7.80653 1.5 9 1.5C10.1935 1.5 11.3381 1.97411 12.182 2.81802C13.0259 3.66193 13.5 4.80653 13.5 6C13.5 11.25 15.75 12.75 15.75 12.75H2.25C2.25 12.75 4.5 11.25 4.5 6Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#0C5941"/><path d="M7.72461 15.75C7.85015 15.9783 8.0347 16.1688 8.25898 16.3014C8.48326 16.434 8.73904 16.504 8.99961 16.504C9.26017 16.504 9.51596 16.434 9.74024 16.3014C9.96452 16.1688 10.1491 15.9783 10.2746 15.75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#0C5941"/></svg>`,
  cloud: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.2086 11.0834H5.25023C4.49274 11.0843 3.74993 10.8745 3.10486 10.4774C2.45979 10.0803 1.9379 9.51157 1.59754 8.83485C1.25717 8.15813 1.11175 7.40007 1.17754 6.64544C1.24333 5.89081 1.51773 5.16936 1.97006 4.56174C2.4224 3.95413 3.03483 3.48432 3.73888 3.20484C4.44293 2.92536 5.21084 2.84723 5.95676 2.97918C6.70267 3.11114 7.39717 3.44797 7.96261 3.95203C8.52805 4.45609 8.94214 5.1075 9.15856 5.83341H10.2086C10.9048 5.83341 11.5724 6.10998 12.0647 6.60226C12.557 7.09454 12.8336 7.76222 12.8336 8.45841C12.8336 9.15461 12.557 9.82229 12.0647 10.3146C11.5724 10.8069 10.9048 11.0834 10.2086 11.0834Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#919191"/></svg>`,
  sync: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5C12.0967 2.50789 14.1092 3.32602 15.6167 4.78333L17.5 6.66667M13.3333 6.66667H17.5V2.5M17.5 10C17.5 11.9891 16.7098 13.8968 15.3033 15.3033C13.8968 16.7098 11.9891 17.5 10 17.5C7.90329 17.4921 5.89081 16.674 4.38333 15.2167L2.5 13.3333M2.5 17.5V13.3333H6.66667" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="white"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.6673 3.5L5.25065 9.91667L2.33398 7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="white"/></svg>`,
  wifiOff: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.83398 7.33333C4.35492 5.07854 7.61846 3.83198 11.0007 3.83198C14.3828 3.83198 17.6464 5.07854 20.1673 7.33333M4.58398 11C6.2975 9.32042 8.60125 8.37964 11.0007 8.37964C13.4001 8.37964 15.7038 9.32042 17.4173 11M7.79232 14.2083C8.64908 13.3685 9.80095 12.8982 11.0007 12.8982C12.2004 12.8982 13.3522 13.3685 14.209 14.2083M11.0007 17.4167V17.875M2.75065 2.75L19.2507 19.25" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#7A5200"/></svg>`,
  appIcon: `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="10" fill="#0C5941"/><path d="M12 23.25V18.75C12 17.1587 12.6321 15.6326 13.7574 14.5074C14.8826 13.3821 16.4087 12.75 18 12.75C19.5913 12.75 21.1174 13.3821 22.2426 14.5074C23.3679 15.6326 24 17.1587 24 18.75V23.25" stroke-width="1.875" stroke-linecap="round" stroke="white"/></svg>`,
} as const;

export type SyncIconName = keyof typeof svgs;

const COLOR_ATTR = /(stroke|fill)="(?!none)(?!url)([^"]+)"/g;

/** Decorative icon (hidden from screen readers). `color` replaces every colour; the app icon keeps its own. */
export function SyncIcon({ name, color, size }: { name: SyncIconName; color?: string; size?: number }) {
  const xml = color && name !== 'appIcon' ? svgs[name].replace(COLOR_ATTR, `$1="${color}"`) : svgs[name];
  const s = size ?? Number(/width="([\d.]+)"/.exec(svgs[name])?.[1] ?? 18);
  return (
    <View aria-hidden pointerEvents="none">
      <SvgXml xml={xml} width={s} height={s} />
    </View>
  );
}
