# Word Counter

Client-side multilingual text analyzer (`src/features/tools/word-counter/`).

## Features & Implementation
- Live counts for words, characters, characters without spaces, sentences, paragraphs, and reading time (`200 WPM`).
- Uses `Intl.Segmenter` (`word`, `grapheme`, `sentence`) with Unicode regex fallbacks for English, Bangla, emoji, and multilingual input.

## Limitations & Testing
- Reading time is an estimate assuming `200` words per minute.
- Unit tests: `src/test/wordCounter.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
