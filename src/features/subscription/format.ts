import { plans, type Plan, type PlanId } from '@/config/subscription';

/**
 * "₦29,900". DM Sans has no Naira sign (docs/design-system.md), so the
 * platform draws it from its fallback font until the font is patched.
 */
export function formatNaira(kobo: number): string {
  const naira = Math.round(kobo / 100);
  return `₦${naira.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/** Screen readers say "29,900 naira" rather than spelling the sign. */
export function spokenNaira(kobo: number): string {
  return `${formatNaira(kobo).slice(1)} naira`;
}

export function planById(id: PlanId): Plan {
  const plan = plans.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown plan ${id}`);
  return plan;
}

/** Yearly price spread over 12 months, in kobo. */
export function monthlyEquivalent(plan: Plan): number {
  return plan.interval === 'year' ? Math.round(plan.priceKobo / 12) : plan.priceKobo;
}

/** Whole-percent saving of a yearly plan against 12 months of the monthly plan, or null. */
export function yearlySaving(plan: Plan, all: Plan[] = plans): number | null {
  if (plan.interval !== 'year') return null;
  const monthly = all.find((p) => p.interval === 'month' && !p.studentOnly);
  if (!monthly) return null;
  const pct = Math.round((1 - plan.priceKobo / (monthly.priceKobo * 12)) * 100);
  return pct > 0 ? pct : null;
}

export const perInterval = (plan: Plan) => (plan.interval === 'year' ? 'per year' : 'per month');
export const slashInterval = (plan: Plan) => (plan.interval === 'year' ? '/ year' : '/ month');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "18 Nov 2026" (day first, as written in Nigeria and elsewhere in the app). Fixed English so it does not depend on Intl data. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "29:41" for a countdown. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** "29 minutes 41 seconds" for screen readers. */
export function spokenCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return [m ? `${m} minute${m === 1 ? '' : 's'}` : '', `${s} second${s === 1 ? '' : 's'}`].filter(Boolean).join(' ');
}
