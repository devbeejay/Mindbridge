/**
 * Guardian consent for users aged 16 to 17 (PRD v1.2, "Age gate & guardian
 * consent"). Like auth, the backend is not built yet, so screens use this
 * interface and a mock.
 *
 * NOTE: the consent flow needs legal review under the NDPA before launch (PRD v1.2, risks).
 */

export type GuardianRequestStatus = 'pending' | 'approved' | 'declined' | 'expired';

export type GuardianRequest = {
  id: string;
  guardianName: string;
  /** Email or phone, as typed. */
  contact: string;
  sentAt: number;
  /** Requests expire if the guardian does not answer. */
  expiresAt: number;
  status: GuardianRequestStatus;
  resendAvailableAt: number;
};

export interface GuardianConsentService {
  sendRequest(input: { guardianName: string; contact: string }): Promise<GuardianRequest>;
  resend(requestId: string): Promise<GuardianRequest>;
  getStatus(requestId: string): Promise<GuardianRequest>;
}

const EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));

/**
 * Mock behaviour (development only): a contact containing "decline" is
 * declined, one containing "expire" expires, and one containing "approve" is
 * approved on the next status check. Anything else stays pending.
 * `__mockSetStatus` lets dev builds move a request along by hand.
 */
export function createMockGuardianConsentService() {
  const requests = new Map<string, GuardianRequest>();

  const nextStatus = (r: GuardianRequest): GuardianRequestStatus => {
    const c = r.contact.toLowerCase();
    if (r.status !== 'pending') return r.status;
    if (Date.now() > r.expiresAt || c.includes('expire')) return 'expired';
    if (c.includes('decline')) return 'declined';
    if (c.includes('approve')) return 'approved';
    return 'pending';
  };

  const service: GuardianConsentService & {
    __mockSetStatus(id: string, status: GuardianRequestStatus): void;
  } = {
    async sendRequest({ guardianName, contact }) {
      await wait();
      const now = Date.now();
      const r: GuardianRequest = {
        id: Math.random().toString(36).slice(2, 10),
        guardianName: guardianName.trim(),
        contact: contact.trim(),
        sentAt: now,
        expiresAt: now + EXPIRY_MS,
        status: 'pending',
        resendAvailableAt: now + RESEND_COOLDOWN_MS,
      };
      requests.set(r.id, r);
      return { ...r };
    },

    async resend(id) {
      await wait();
      const r = requests.get(id);
      if (!r) throw new Error('Request not found');
      const now = Date.now();
      const fresh: GuardianRequest = {
        ...r,
        sentAt: now,
        expiresAt: now + EXPIRY_MS,
        status: 'pending',
        resendAvailableAt: now + RESEND_COOLDOWN_MS,
      };
      requests.set(id, fresh);
      return { ...fresh };
    },

    async getStatus(id) {
      await wait(200);
      const r = requests.get(id);
      if (!r) throw new Error('Request not found');
      r.status = nextStatus(r);
      return { ...r };
    },

    __mockSetStatus(id, status) {
      const r = requests.get(id);
      if (r) r.status = status;
    },
  };
  return service;
}

export const guardianConsentService = createMockGuardianConsentService();

/** True while the mock is wired in. Screens show preview controls only then. */
export const isMockGuardianConsent = true;
