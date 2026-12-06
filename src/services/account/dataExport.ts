import type { AuthUser } from '@/services/auth';
import { APP_KEY_PREFIX } from '@/services/storage/localData';

/** Friendly section names for keys we know. Other flows' keys appear under their own name. */
const SECTION_NAMES: Record<string, string> = {
  'mindbridge.onboarding.v1': 'profileAndConsent',
  'mindbridge.checkins.v1': 'checkIns',
  'mindbridge.reminders.v1': 'reminderSettings',
  'mindbridge.journal.v1': 'journalEntries',
  'mindbridge.journal.draft.v1': 'journalDraft',
  'mindbridge.reflection.v1': 'weeklyReflection',
  'mindbridge.crisis.trustedContact.v1': 'trustedContact',
  'mindbridge.crisis.safetyPlan.v1': 'safetyPlan',
};

export type DataExport = {
  format: 'mindbridge-export';
  version: 1;
  exportedAt: string;
  account: { signInMethod: AuthUser['method']; anonymous: boolean; email?: string; phone?: string } | null;
  data: Record<string, unknown>;
};

/** Everything we hold about the person, as one JSON document (PRD v1.2 "Data export"). */
export function buildExport(user: AuthUser | null, personal: Record<string, unknown>, now = new Date()): DataExport {
  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(personal)) {
    data[SECTION_NAMES[key] ?? key.slice(APP_KEY_PREFIX.length)] = value;
  }
  return {
    format: 'mindbridge-export',
    version: 1,
    exportedAt: now.toISOString(),
    account: user
      ? {
          signInMethod: user.method,
          anonymous: user.isAnonymous,
          ...(user.email ? { email: user.email } : {}),
          ...(user.phone ? { phone: user.phone } : {}),
        }
      : null,
    data,
  };
}

export type ExportSummary = { checkIns: number; journalEntries: number; sections: number; bytes: number };

export function summarizeExport(doc: DataExport, json: string): ExportSummary {
  const count = (v: unknown) => (Array.isArray(v) ? v.length : 0);
  return {
    checkIns: count(doc.data.checkIns),
    journalEntries: count(doc.data.journalEntries),
    sections: Object.keys(doc.data).length,
    bytes: new TextEncoder().encode(json).length,
  };
}

export function exportFileName(now = new Date()) {
  const d = now.toISOString().slice(0, 10);
  return `mindbridge-export-${d}.json`;
}
