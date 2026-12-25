export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthdayIso: string;
  daysUntilNextBirthday: number;
  isBirthdayToday: boolean;
  isLeapYearBirthday: boolean;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseIsoDateParts(isoDate: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match?.[1] || !match[2] || !match[3]) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1) {
    return null;
  }

  const maxDays = daysInMonth(year, month);
  if (day > maxDays) {
    return null;
  }

  return { year, month, day };
}

export function formatIsoDate(date: CalendarDate): string {
  const y = String(date.year).padStart(4, '0');
  const m = String(date.month).padStart(2, '0');
  const d = String(date.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayLocalIsoDate(): string {
  const now = new Date();
  return formatIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

function toUtcDayNumber(date: CalendarDate): number {
  return Math.floor(Date.UTC(date.year, date.month - 1, date.day) / 86_400_000);
}

function compareDates(a: CalendarDate, b: CalendarDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export type AgeCalculationOutput =
  | { ok: true; result: AgeResult }
  | { ok: false; error: string };

export function calculateAge(
  dobIso: string,
  referenceIso: string = getTodayLocalIsoDate(),
): AgeCalculationOutput {
  if (!dobIso.trim()) {
    return { ok: false, error: 'Please select your date of birth.' };
  }

  const dob = parseIsoDateParts(dobIso);
  if (!dob) {
    return { ok: false, error: 'Please enter a valid calendar date (YYYY-MM-DD).' };
  }

  const ref = parseIsoDateParts(referenceIso);
  if (!ref) {
    return { ok: false, error: 'Reference date is invalid.' };
  }

  if (compareDates(dob, ref) > 0) {
    return { ok: false, error: 'Date of birth cannot be in the future.' };
  }

  let years = ref.year - dob.year;
  let months = ref.month - dob.month;
  let days = ref.day - dob.day;

  let borrowMonth = ref.month;
  let borrowYear = ref.year;
  while (days < 0) {
    months -= 1;
    borrowMonth = borrowMonth === 1 ? 12 : borrowMonth - 1;
    borrowYear = borrowMonth === 12 ? borrowYear - 1 : borrowYear;
    days += daysInMonth(borrowYear, borrowMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = toUtcDayNumber(ref) - toUtcDayNumber(dob);
  const isLeapYearBirthday = dob.month === 2 && dob.day === 29;

  const resolveBirthdayInYear = (targetYear: number): CalendarDate => {
    if (isLeapYearBirthday && !isLeapYear(targetYear)) {
      return { year: targetYear, month: 2, day: 28 };
    }
    return { year: targetYear, month: dob.month, day: dob.day };
  };

  let nextBirthday = resolveBirthdayInYear(ref.year);
  const isBirthdayToday = compareDates(nextBirthday, ref) === 0;

  if (compareDates(nextBirthday, ref) < 0) {
    nextBirthday = resolveBirthdayInYear(ref.year + 1);
  }

  const daysUntilNextBirthday = toUtcDayNumber(nextBirthday) - toUtcDayNumber(ref);

  return {
    ok: true,
    result: {
      years,
      months,
      days,
      totalDays,
      nextBirthdayIso: formatIsoDate(nextBirthday),
      daysUntilNextBirthday,
      isBirthdayToday,
      isLeapYearBirthday,
    },
  };
}
