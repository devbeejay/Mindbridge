import type { JournalTag } from '@/services/journal';

import type { ReflectionGenerator, ReflectionSuggestion } from './types';

/** Fewest entries in the range before a reflection is offered. */
export const MIN_ENTRIES = 2;

const tagWords: Record<JournalTag, string> = { work: 'work', sleep: 'sleep', family: 'family', money: 'money' };
const tagThemes: Record<JournalTag, string> = { work: 'Work', sleep: 'Sleep', family: 'Family', money: 'Money' };

const suggestionsByTag: Record<JournalTag, ReflectionSuggestion> = {
  work: { id: 'walk', text: 'Take a 10-minute walk after lunch' },
  sleep: { id: 'write-before-bed', text: 'Write for 3 minutes before bed, not scrolling' },
  family: { id: 'reach-out', text: 'Send a short message to someone you trust' },
  money: { id: 'money-step', text: 'Write down one money worry and one small next step' },
};
const fallbackSuggestions: ReflectionSuggestion[] = [
  { id: 'write-before-bed', text: 'Write for 3 minutes before bed, not scrolling' },
  { id: 'breathe', text: 'Try one minute of slow breathing each day' },
];

function listWords(words: string[]) {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);

/**
 * Stand-in for the AI weekly reflection: fixed sentences filled in from
 * counts (entries, topics, check-in moods). It reads no meaning into what
 * was written and sends nothing anywhere. Replace behind ReflectionGenerator
 * once on-device vs Claude API is decided.
 */
export function createTemplateReflectionGenerator(): ReflectionGenerator {
  return {
    async generate({ entries, checkIns, from, to }) {
      if (entries.length < MIN_ENTRIES) return null;

      const counts = new Map<JournalTag, number>();
      for (const e of entries) for (const t of e.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 3);

      const heavy = checkIns.filter((c) => c.mood === 'low' || c.mood === 'rough').length;
      const light = checkIns.filter((c) => c.mood === 'great' || c.mood === 'good').length;
      let headline = 'A week of putting things into words.';
      if (checkIns.length >= 2) {
        if (heavy > checkIns.length / 2) headline = 'A heavy week. Be gentle with yourself.';
        else if (light > checkIns.length / 2) headline = 'A steadier week, with some lighter days.';
        else headline = 'A mixed week, with ups and downs.';
      }

      const topicLine = top.length ? `You wrote most about ${listWords(top.slice(0, 2).map((t) => tagWords[t]))}.` : '';
      const summary = [`You wrote ${times(entries.length)} this week.`, topicLine].filter(Boolean).join(' ');

      let noticed = summary;
      if (checkIns.length) {
        noticed += ` You checked in on ${checkIns.length} ${checkIns.length === 1 ? 'day' : 'days'}`;
        noticed += light ? `, and ${light} of them felt good or great.` : '.';
      }
      noticed += ' Writing it down is a good habit to keep.';

      const suggestions = top.map((t) => suggestionsByTag[t]);
      for (const s of fallbackSuggestions) if (!suggestions.some((x) => x.id === s.id)) suggestions.push(s);

      return {
        from,
        to,
        summary,
        headline,
        themes: top.map((t) => tagThemes[t]),
        noticed,
        suggestions: suggestions.slice(0, 2),
        promptId: 'reflection-helped',
        source: 'template',
      };
    },
  };
}
