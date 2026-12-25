import { describe, expect, it } from 'vitest';
import { calculateAge } from '@/features/tools/age-calculator/engine';

describe('age calculator engine', () => {
  it('calculates exact calendar age for normal dates', () => {
    const res = calculateAge('2000-03-15', '2026-12-25');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.result.years).toBe(26);
      expect(res.result.months).toBe(9);
      expect(res.result.days).toBe(10);
      expect(res.result.isBirthdayToday).toBe(false);
    }
  });

  it('handles leap-year birthdays and month-end boundaries', () => {
    const leap = calculateAge('2004-02-29', '2025-03-01');
    expect(leap.ok).toBe(true);
    if (leap.ok) {
      expect(leap.result.years).toBe(21);
      expect(leap.result.months).toBe(0);
      expect(leap.result.days).toBe(0);
      expect(leap.result.isLeapYearBirthday).toBe(true);
      expect(leap.result.nextBirthdayIso).toBe('2026-02-28');
    }

    const monthEnd = calculateAge('2020-01-31', '2021-03-01');
    expect(monthEnd.ok).toBe(true);
    if (monthEnd.ok) {
      expect(monthEnd.result.years).toBe(1);
      expect(monthEnd.result.months).toBe(0);
      expect(monthEnd.result.days).toBe(29);
    }
  });

  it('rejects future and invalid dates', () => {
    expect(calculateAge('', '2026-12-25')).toMatchObject({ ok: false });
    expect(calculateAge('2025-02-29', '2026-12-25')).toMatchObject({ ok: false });
    expect(calculateAge('2030-01-01', '2026-12-25')).toMatchObject({ ok: false });
  });
});
