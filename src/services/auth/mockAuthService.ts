import { AuthError, type AuthService, type AuthUser, type CodeChallenge } from './types';

/**
 * In-memory stand-in for the real auth provider. No network calls, no keys.
 *
 * Test inputs (development only):
 * - Code `123456` is accepted. `000000` acts as an expired code. Anything else is wrong.
 * - After 5 wrong codes the challenge is locked (Figma: "wait 10 minutes").
 * - A phone number or email containing `0000` fails with a network error, to
 *   reach the "Sign up · no connection" screen.
 * - Any password of 8+ characters works. `wrong-password` is always rejected.
 */
export const MOCK_VALID_CODE = '123456';
export const MOCK_EXPIRED_CODE = '000000';

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 42 * 1000;
const MAX_ATTEMPTS = 5;
const LATENCY_MS = 400;

type Challenge = CodeChallenge & { phone: string; attempts: number };

const wait = (ms = LATENCY_MS) => new Promise((r) => setTimeout(r, ms));
const randomId = () => Math.random().toString(36).slice(2, 10);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function simulateNetwork(value: string) {
  if (value.includes('0000')) throw new AuthError('network');
}

export function maskPhone(phone: string) {
  const digits = phone.replace(/\s/g, '');
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 4)} ••• ••• ${digits.slice(-4)}`;
}

export function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  return `${name.charAt(0)}•••@${domain}`;
}

export function createMockAuthService(): AuthService {
  let current: AuthUser | null = null;
  const listeners = new Set<(u: AuthUser | null) => void>();
  const challenges = new Map<string, Challenge>();
  const knownEmails = new Set<string>();
  const knownPhones = new Set<string>();

  const setUser = (user: AuthUser | null) => {
    current = user;
    listeners.forEach((l) => l(user));
  };

  const newChallenge = (phone: string): Challenge => {
    const now = Date.now();
    return {
      challengeId: randomId(),
      destination: phone,
      expiresAt: now + CODE_TTL_MS,
      resendAvailableAt: now + RESEND_COOLDOWN_MS,
      phone,
      attempts: 0,
    };
  };

  const publicChallenge = ({ phone: _phone, attempts: _a, ...rest }: Challenge): CodeChallenge => rest;

  return {
    getCurrentUser: () => current,

    onAuthStateChanged(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async sendPhoneCode(phone) {
      await wait();
      const digits = phone.replace(/[^\d+]/g, '');
      if (digits.replace('+', '').length < 10) throw new AuthError('invalid-phone');
      simulateNetwork(digits);
      const c = newChallenge(phone.trim());
      challenges.set(c.challengeId, c);
      return publicChallenge(c);
    },

    async resendCode(challengeId) {
      await wait();
      const old = challenges.get(challengeId);
      if (!old) throw new AuthError('code-expired');
      if (Date.now() < old.resendAvailableAt) throw new AuthError('resend-too-soon');
      const c = newChallenge(old.phone);
      challenges.delete(challengeId);
      challenges.set(c.challengeId, c);
      return publicChallenge(c);
    },

    async verifyCode(challengeId, code) {
      await wait();
      const c = challenges.get(challengeId);
      if (!c) throw new AuthError('code-expired');
      if (c.attempts >= MAX_ATTEMPTS) throw new AuthError('too-many-attempts');
      if (code === MOCK_EXPIRED_CODE || Date.now() > c.expiresAt) throw new AuthError('code-expired');
      if (code !== MOCK_VALID_CODE) {
        c.attempts += 1;
        throw new AuthError(c.attempts >= MAX_ATTEMPTS ? 'too-many-attempts' : 'invalid-code');
      }
      challenges.delete(challengeId);
      const isNewUser = !knownPhones.has(c.phone);
      knownPhones.add(c.phone);
      const user: AuthUser = { id: randomId(), method: 'phone', isAnonymous: false, phone: c.phone, isNewUser };
      setUser(user);
      return user;
    },

    async signUpWithEmail(email, password) {
      await wait();
      const e = email.trim().toLowerCase();
      if (!EMAIL_RE.test(e)) throw new AuthError('invalid-email');
      if (password.length < 8) throw new AuthError('weak-password');
      simulateNetwork(e);
      if (knownEmails.has(e)) throw new AuthError('email-in-use');
      knownEmails.add(e);
      const user: AuthUser = { id: randomId(), method: 'email', isAnonymous: false, email: e, isNewUser: true };
      setUser(user);
      return user;
    },

    async signInWithEmail(email, password) {
      await wait();
      const e = email.trim().toLowerCase();
      if (!EMAIL_RE.test(e)) throw new AuthError('invalid-email');
      simulateNetwork(e);
      if (password.length < 8 || password === 'wrong-password') throw new AuthError('wrong-credentials');
      const isNewUser = !knownEmails.has(e);
      knownEmails.add(e);
      const user: AuthUser = { id: randomId(), method: 'email', isAnonymous: false, email: e, isNewUser };
      setUser(user);
      return user;
    },

    async sendPasswordReset(email) {
      await wait();
      const e = email.trim().toLowerCase();
      if (!EMAIL_RE.test(e)) throw new AuthError('invalid-email');
      simulateNetwork(e);
    },

    async signInWithGoogle() {
      await wait();
      const user: AuthUser = { id: randomId(), method: 'google', isAnonymous: false, isNewUser: true };
      setUser(user);
      return user;
    },

    async signInWithApple() {
      await wait();
      const user: AuthUser = { id: randomId(), method: 'apple', isAnonymous: false, isNewUser: true };
      setUser(user);
      return user;
    },

    async signInAnonymously() {
      // Works offline: no wait, no network check.
      const user: AuthUser = { id: randomId(), method: 'anonymous', isAnonymous: true, isNewUser: true };
      setUser(user);
      return user;
    },

    async signOut() {
      setUser(null);
    },
  };
}
