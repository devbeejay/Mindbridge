/** Lengths of the Insights mood timeline (PRD v1.2: 7 / 30 / 90-day trends). */
export type TrendRange = 7 | 30 | 90;

/**
 * What this person's plan unlocks. Only what Phase 1 screens need today;
 * Flow 7 (free limit and upgrade) can add more fields.
 */
export type Entitlements = {
  plan: 'free' | 'premium';
  /** Trend ranges that can be opened on Insights. Free = 7 days (PRD v1.2 freemium tier). */
  trendRanges: TrendRange[];
};

/**
 * Where the app asks what is unlocked. Insights only talks to this
 * interface, so the payments flow can swap in the real check (store
 * receipts or Paystack, still open in PRD v1.2 section 10) in one place.
 */
export interface EntitlementService {
  get(): Promise<Entitlements>;
  /** Called again whenever the plan changes (after a purchase or expiry). Returns an unsubscribe. */
  subscribe(listener: (e: Entitlements) => void): () => void;
  /**
   * Opens the upgrade screen, or null while there is no paywall yet.
   * Insights hides its "See Premium" button when this is null.
   */
  openUpgrade: (() => void) | null;
}
