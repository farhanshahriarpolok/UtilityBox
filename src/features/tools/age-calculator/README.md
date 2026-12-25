# Age Calculator

Client-side calendar age calculator (`src/features/tools/age-calculator/`).

## Features & Implementation
- Uses exact calendar arithmetic (no `365`-day division) to compute years, months, days, total days lived, and next birthday countdown.
- Handles leap-year `Feb 29` birthdays (observed `Feb 28` in non-leap years), month-end boundaries, and rejects invalid/future dates.

## Limitations & Testing
- Uses the user's local system date as the reference "today" date.
- Unit tests: `src/test/ageCalculator.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
