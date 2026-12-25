# JSON Formatter

Client-side JSON validator, formatter, and minifier (`src/features/tools/json-formatter/`).

## Features & Implementation
- Uses native `JSON.parse` and `JSON.stringify` (never `eval`).
- Pretty-prints with `2` or `4` spaces, minifies, validates objects/arrays/primitives, and extracts line/column syntax error positions where reported by the JS engine.

## Limitations & Testing
- Very large payloads (tens of megabytes) are bounded by browser tab memory.
- Unit tests: `src/test/jsonFormatter.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
