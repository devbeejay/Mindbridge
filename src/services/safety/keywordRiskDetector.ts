import { DRAFT_RISK_PHRASES } from './keywords';
import type { RiskDetector } from './types';

export function normalise(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[‐-―]/g, '-')
    .replace(/\s+/g, ' ');
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Simple local check: runs on the device, keeps no record of what matched,
 * and sends nothing anywhere.
 */
export function createKeywordRiskDetector(phrases: readonly string[] = DRAFT_RISK_PHRASES): RiskDetector {
  const patterns = phrases.map((p) => new RegExp(`(^|[^a-z'])${escape(normalise(p)).replace(/ /g, '\\s+')}($|[^a-z'])`));
  return {
    check(text) {
      const t = normalise(text);
      return patterns.some((re) => re.test(t)) ? { level: 'concern' } : { level: 'none' };
    },
  };
}
