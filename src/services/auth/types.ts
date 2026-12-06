/**
 * Auth contract for MindBridge.
 *
 * The backend is not decided yet (PRD v1.2 names Firebase Auth). Screens only
 * talk to this interface, so a real provider can be dropped in later without
 * touching UI code. See `mockAuthService.ts` for the stand-in used today.
 */

export type AuthMethod = 'phone' | 'email' | 'google' | 'apple' | 'anonymous';

export type AuthUser = {
  id: string;
  method: AuthMethod;
  /** Anonymous users can turn their account into a full one later (PRD: Anonymous mode). */
  isAnonymous: boolean;
  phone?: string;
  email?: string;
  /** True the first time this person signs in, so the app knows to run set-up. */
  isNewUser: boolean;
};

/** A code was sent. Pass this back to `verifyCode`. */
export type CodeChallenge = {
  challengeId: string;
  /** Where the code went, masked for display. */
  destination: string;
  /** Epoch ms after which the code no longer works (Figma: 10 minutes). */
  expiresAt: number;
  /** Epoch ms before which a new code cannot be requested (Figma: 0:42 countdown). */
  resendAvailableAt: number;
};

export type AuthErrorCode =
  | 'network' // no connection: show "Sign up · no connection"
  | 'invalid-code'
  | 'code-expired'
  | 'too-many-attempts' // Figma: after 5 wrong tries, wait 10 minutes
  | 'resend-too-soon'
  | 'invalid-phone'
  | 'invalid-email'
  | 'weak-password'
  | 'wrong-credentials'
  | 'email-in-use'
  | 'cancelled' // user closed the Google or Apple sheet
  | 'unknown';

export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'AuthError';
  }
}

export interface AuthService {
  /** Current user, or null when signed out. */
  getCurrentUser(): AuthUser | null;
  /** Subscribe to sign-in and sign-out. Returns an unsubscribe function. */
  onAuthStateChanged(listener: (user: AuthUser | null) => void): () => void;

  /** Phone OTP (primary path in Figma). */
  sendPhoneCode(phone: string): Promise<CodeChallenge>;
  verifyCode(challengeId: string, code: string): Promise<AuthUser>;
  resendCode(challengeId: string): Promise<CodeChallenge>;

  /** Email and password (PRD: "Phone OTP or email + password"). */
  signUpWithEmail(email: string, password: string): Promise<AuthUser>;
  signInWithEmail(email: string, password: string): Promise<AuthUser>;
  /** Always resolves for well-formed emails, so it does not reveal who has an account. */
  sendPasswordReset(email: string): Promise<void>;

  signInWithGoogle(): Promise<AuthUser>;
  signInWithApple(): Promise<AuthUser>;

  /** Stigma-sensitive path: use the app without giving any contact details. */
  signInAnonymously(): Promise<AuthUser>;

  signOut(): Promise<void>;
}
