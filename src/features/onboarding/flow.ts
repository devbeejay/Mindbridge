import { router } from 'expo-router';

import { accountService } from '@/services/account';
import { AuthError, type AuthUser } from '@/services/auth';

/**
 * Where to go once someone is signed in. An account waiting to be deleted
 * offers a restore first (14-day recovery). Returning users skip set-up.
 */
export async function routeAfterAuth(user: AuthUser, complete: () => void) {
  const pending = await accountService.findPendingDeletion(user).catch(() => null);
  if (pending) {
    router.replace('/account/restore');
  } else if (user.isNewUser) {
    router.replace('/onboarding/consent');
  } else {
    complete();
    router.replace('/');
  }
}

/** Friendly copy for each auth error. Network errors go to their own screen instead. */
export function authErrorMessage(err: unknown): string {
  const code = err instanceof AuthError ? err.code : 'unknown';
  switch (code) {
    case 'invalid-code':
    case 'code-expired':
      return "That code didn't work. It may have expired.";
    case 'too-many-attempts':
      return 'Too many wrong tries. Please wait 10 minutes, then ask for a new code.';
    case 'resend-too-soon':
      return 'Please wait a moment before asking for a new code.';
    case 'invalid-phone':
      return 'Check the phone number. Use 11 digits, like 0803 123 4567, or start with +234.';
    case 'invalid-email':
      return 'Check the email address. It should look like name@example.com.';
    case 'weak-password':
      return 'Use at least 8 characters for your password.';
    case 'wrong-credentials':
      return "That email and password don't match. Try again or reset your password.";
    case 'email-in-use':
      return 'That email already has an account. Sign in instead.';
    case 'cancelled':
      return '';
    case 'network':
      return 'No connection. Please try again when you are back online.';
    default:
      return 'Something went wrong on our side. Try again in a moment.';
  }
}

export const isNetworkError = (err: unknown) => err instanceof AuthError && err.code === 'network';

/** "0:42" style countdown text. */
export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
