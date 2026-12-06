import { plans } from '@/config/subscription';

import { formatCountdown, formatDate, formatNaira, monthlyEquivalent, planById, spokenNaira, yearlySaving } from '../format';

describe('subscription formatting', () => {
  it('formats Naira from kobo', () => {
    expect(formatNaira(29_900_00)).toBe('₦29,900');
    expect(formatNaira(0)).toBe('₦0');
    expect(spokenNaira(3_500_00)).toBe('3,500 naira');
  });

  it('derives the yearly plan lines from the config (Figma: ₦2,492 a month, save 29%)', () => {
    const yearly = planById('plus-yearly');
    expect(formatNaira(monthlyEquivalent(yearly))).toBe('₦2,492');
    expect(yearlySaving(yearly, plans)).toBe(29);
    expect(yearlySaving(planById('plus-monthly'))).toBeNull();
  });

  it('formats dates and countdowns', () => {
    expect(formatDate(new Date(2026, 10, 18).toISOString())).toBe('Nov 18, 2026');
    expect(formatCountdown(29 * 60_000 + 41_000)).toBe('29:41');
    expect(formatCountdown(-5)).toBe('0:00');
  });
});
