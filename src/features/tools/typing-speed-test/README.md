# Typing Speed Test

Client-side typing speed and accuracy test (`src/features/tools/typing-speed-test/`).

## Features & Implementation
- `30s` and `60s` modes with built-in passages (`passages.ts`), timer starting on first typed character, live WPM (`(correctChars / 5) / elapsedMinutes`), accuracy percentage, character-level visual feedback, Restart, and New Passage.
- Locks duration and passage selection while a test is active; cleans up `setInterval` on completion, restart, and unmount.

## Limitations & Testing
- Uses local curated passages with no external API or leaderboard persistence.
- Unit/component tests: `src/test/typingSpeedTest.test.tsx`; E2E: `tests/e2e/all-tools.spec.ts`.
