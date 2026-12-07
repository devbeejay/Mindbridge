import type { AuthUser } from '@/services/auth';

/** PRD v1.2: sign back in within 14 days to restore; everything is gone within 30 days of the request. */
export const RECOVERY_DAYS = 14;
export const PURGE_DAYS = 30;

export type DeletionRequest = {
  requestedAt: string; // ISO
  /** Signing in before this restores the account. Null for anonymous accounts, which cannot sign back in. */
  recoverUntil: string | null;
  /** Everything is permanently deleted by this date. */
  purgeBy: string;
};

/**
 * Account lifecycle on the backend. Screens only talk to this interface;
 * the mock stands in until the backend exists.
 */
export interface AccountService {
  /**
   * Starts deletion. `snapshot` is what the backend holds for this account
   * (today, everything on the phone), kept for the recovery window only.
   */
  requestDeletion(user: AuthUser, snapshot: Record<string, unknown>): Promise<DeletionRequest>;
  /** A deletion still inside its recovery window, or null. */
  findPendingDeletion(user: AuthUser): Promise<DeletionRequest | null>;
  /** Cancels deletion and returns the account's data. */
  restore(user: AuthUser): Promise<Record<string, unknown>>;
}

/** How the backend would know the same person again: their sign-in identity, not a session id. */
export function accountKey(user: AuthUser) {
  if (user.email) return `email:${user.email.toLowerCase()}`;
  if (user.phone) return `phone:${user.phone.replace(/[^\d+]/g, '')}`;
  if (user.method === 'google' || user.method === 'apple') return user.method; // mock: one account per provider
  return `${user.method}:${user.id}`;
}

export function addDays(iso: string, days: number) {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
