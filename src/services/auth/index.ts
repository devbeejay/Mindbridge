import { createMockAuthService } from './mockAuthService';
import type { AuthService } from './types';

/**
 * The one auth instance the app uses. Swap the mock for a real provider here
 * (for example a Firebase Auth adapter that implements `AuthService`).
 */
export const authService: AuthService = createMockAuthService();

export { AuthError } from './types';
export type { AuthErrorCode, AuthMethod, AuthService, AuthUser, CodeChallenge } from './types';
export { MOCK_EXPIRED_CODE, MOCK_VALID_CODE, maskEmail, maskPhone } from './mockAuthService';
