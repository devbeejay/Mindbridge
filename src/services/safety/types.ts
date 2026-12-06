/**
 * Result of looking at a journal entry for signs the writer may be at risk.
 * `concern` only ever shows the gentle in-app check-in. Nothing is sent to
 * anyone and nobody is alerted (PRD v1.2, "Journal safety check-in").
 */
export type RiskCheck = { level: 'none' } | { level: 'concern' };

/** Swappable detector. The app only talks to this interface. */
export interface RiskDetector {
  check(text: string): RiskCheck;
}
