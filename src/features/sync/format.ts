import { dayKey, formatTime } from '@/features/checkin/dates';
import type { SyncKind } from '@/services/sync';

export const kindLabel: Record<SyncKind, string> = { checkin: 'Check-in', journal: 'Journal entry' };

/** "12 min ago", "just now", "3 h ago", "2 days ago". */
export function timeAgo(iso: string, now = new Date()) {
  const mins = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}

/** "Today, 8:15 PM", "Yesterday, 9:40 PM", "Mon 1 Dec, 9:40 PM". */
export function dayAndTime(iso: string, now = new Date()) {
  const d = new Date(iso);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const day =
    dayKey(d) === dayKey(now)
      ? 'Today'
      : dayKey(d) === dayKey(yesterday)
        ? 'Yesterday'
        : d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day}, ${formatTime(iso)}`;
}

export function itemCount(n: number) {
  return n === 1 ? '1 item' : `${n} items`;
}
