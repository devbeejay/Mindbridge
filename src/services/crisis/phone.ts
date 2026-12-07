import { Platform } from 'react-native';

/** Digits only, keeping one leading +. "0803 123 4567" -> "08031234567". */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/\D/g, '');
}

/**
 * Accepts Nigerian mobile and landline numbers (0 + 10 digits, or +234 + 10
 * digits) and other international numbers (+ and 8 to 15 digits), so a
 * contact abroad still works.
 */
export function isValidPhone(raw: string): boolean {
  const n = normalisePhone(raw);
  if (/^0\d{10}$/.test(n)) return true;
  if (/^\+234\d{10}$/.test(n)) return true;
  return /^\+\d{8,15}$/.test(n);
}

/** Pre-filled SMS link. iOS wants "&body=", Android and the web "?body=". */
export function smsUrl(phone: string, body: string, os: string = Platform.OS): string {
  const sep = os === 'ios' ? '&' : '?';
  return `sms:${normalisePhone(phone)}${sep}body=${encodeURIComponent(body)}`;
}

export function telUrl(phone: string): string {
  return `tel:${normalisePhone(phone)}`;
}
