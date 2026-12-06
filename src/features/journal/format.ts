import { dayKey, formatTime } from '@/features/checkin/dates';

/** First line is the title, the rest is the preview (Figma Journal list cards). */
export function splitEntry(body: string) {
  const text = body.trim();
  const nl = text.indexOf('\n');
  const first = nl >= 0 ? text.slice(0, nl) : text;
  const rest = nl >= 0 ? text.slice(nl + 1).trim() : '';
  // A long single paragraph: use its first sentence as the title.
  if (!rest && first.length > 60) {
    const m = /^(.{12,80}?[.!?])\s+(.+)$/s.exec(first);
    if (m) return { title: m[1], preview: m[2] };
  }
  return { title: first, preview: rest.replace(/\s+/g, ' ') };
}

export function wordCount(text: string) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

export function addDays(day: string, delta: number) {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

/** "Today · 8:15 PM", "Yesterday · 9:40 PM", "Mon · 7:05 AM", "Oct 27 · 7:05 AM". */
export function entryDateLabel(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = dayKey(date);
  const today = dayKey(now);
  let label: string;
  if (day === today) label = 'Today';
  else if (day === addDays(today, -1)) label = 'Yesterday';
  else if (day > addDays(today, -7)) label = date.toLocaleDateString('en-GB', { weekday: 'short' });
  else label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${label} · ${formatTime(iso)}`;
}

/** "Oct 27 to Nov 2" for the reflection range. */
export function rangeLabel(from: string, to: string) {
  const fmt = (d: string) => {
    const [y, m, dd] = d.split('-').map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  return `${fmt(from)} to ${fmt(to)}`;
}
