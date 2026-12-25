# Unit Converter

Client-side measurement unit converter (`src/features/tools/unit-converter/`).

## Features & Implementation
- Supports Length, Weight / Mass, Temperature (`°C`, `°F`, `K` with exact offset formulas), and Volume.
- Instant conversion, unit swapping, decimal/zero/negative/scientific-notation formatting, and invalid input rejection.

## Limitations & Testing
- Volume imperial units use US customary definitions (`US Gallon`, `US Quart`, `US Pint`, `US Cup`, `US Fluid Ounce`).
- Unit tests: `src/test/unitConverter.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
