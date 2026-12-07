/** Someone the user chose to text when things get hard. Kept on the device only. */
export type TrustedContact = {
  name: string;
  /** As typed, normalised to digits with an optional leading +. */
  phone: string;
  /** The pre-agreed message. Opens in the SMS app; never sent by MindBridge. */
  message: string;
  updatedAt: string;
};

/**
 * Safety plan sections, after the Stanley-Brown Safety Planning Intervention.
 * Wording of every prompt is a DRAFT for clinical review (PRD v1.2 §8).
 */
export type SafetyPlanSectionId = 'warningSigns' | 'coping' | 'peoplePlaces' | 'professionals' | 'makingSafe';

export type SafetyPlan = Record<SafetyPlanSectionId, string[]> & { updatedAt?: string };

export const emptySafetyPlan = (): SafetyPlan => ({
  warningSigns: [],
  coping: [],
  peoplePlaces: [],
  professionals: [],
  makingSafe: [],
});

/** Swappable store. Only this interface touches storage. */
export interface CrisisStore {
  getTrustedContact(): Promise<TrustedContact | null>;
  saveTrustedContact(contact: TrustedContact): Promise<void>;
  removeTrustedContact(): Promise<void>;
  getSafetyPlan(): Promise<SafetyPlan>;
  saveSafetyPlan(plan: SafetyPlan): Promise<void>;
  clear(): Promise<void>;
}
