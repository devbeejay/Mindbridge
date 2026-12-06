/**
 * DRAFT KEYWORD LIST. NOT CLINICALLY REVIEWED.
 *
 * PRD v1.2 (section 8): the journal check-in wording and this keyword list
 * must be reviewed by a licensed clinical psychologist before launch.
 * Still to do with that reviewer:
 *  - Nigerian Pidgin, Yoruba, Igbo and Hausa phrases (none are here yet).
 *  - Whether to widen to hopelessness phrases, and how to handle negation
 *    ("I would never hurt myself") and quoted text. Today any match shows
 *    the check-in, which errs on the side of offering help.
 *
 * Phrases are matched on whole words, case-insensitive, with curly
 * apostrophes and extra spaces normalised.
 */
export const DRAFT_RISK_PHRASES: readonly string[] = [
  'kill myself',
  'killing myself',
  'end my life',
  'ending my life',
  'take my own life',
  'want to die',
  'wanna die',
  'wish i was dead',
  'wish i were dead',
  'better off dead',
  'better off without me',
  'suicide',
  'suicidal',
  'hurt myself',
  'hurting myself',
  'harm myself',
  'self harm',
  'self-harm',
  'cut myself',
  'cutting myself',
  'no reason to live',
  "don't want to be here anymore",
  "don't want to live",
  "can't go on",
];
