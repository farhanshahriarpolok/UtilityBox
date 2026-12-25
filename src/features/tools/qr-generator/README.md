# QR Code Generator

Client-side QR code generator (`src/features/tools/qr-generator/`) powered by `qrcode`.

## Features & Implementation
- Generates scannable QR codes from text/URLs (up to `2,000` characters) with configurable size (`192`–`512` px), error correction (`L`, `M`, `Q`, `H`), and foreground/background colors.
- Computes WCAG contrast ratio and warns when contrast falls below `3:1`.
- Supports PNG and SVG downloads plus copying input text.

## Limitations & Testing
- Maximum `2,000` characters for reliable scanner density.
- Unit tests (including `jsqr` pixel scan verification): `src/test/qrGenerator.test.ts`; E2E: `tests/e2e/all-tools.spec.ts`.
