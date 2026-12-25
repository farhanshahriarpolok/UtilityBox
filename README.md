# UtilityBox

UtilityBox is an all-in-one, browser-based online utility tools platform built with React, TypeScript, Vite, and Tailwind CSS.

## Available Tools

All eight MVP tools run locally in the browser with route-level `React.lazy` code splitting:

1. **Image Compressor** (`/tools/image-compressor`) — Compress JPEG, PNG, and WebP images with size comparison and transparency handling.
2. **Image Resizer** (`/tools/image-resizer`) — Resize JPEG, PNG, and WebP images with aspect-ratio lock and presets.
3. **QR Code Generator** (`/tools/qr-generator`) — Generate scannable QR codes with contrast warnings and PNG/SVG downloads.
4. **Word Counter** (`/tools/word-counter`) — Count words, characters, sentences, paragraphs, and reading time (including Bangla and emoji).
5. **JSON Formatter** (`/tools/json-formatter`) — Validate, pretty-print, and minify JSON with line/column syntax feedback.
6. **Age Calculator** (`/tools/age-calculator`) — Calculate exact calendar age, total days lived, and next birthday countdown.
7. **Unit Converter** (`/tools/unit-converter`) — Convert Length, Weight / Mass, Temperature, and Volume units.
8. **Typing Speed Test** (`/tools/typing-speed-test`) — 30s and 60s typing tests with live WPM and accuracy metrics.

## Technology Stack

- **UI & Routing**: React 19, TypeScript, React Router, Lucide React
- **QR Rendering**: `qrcode` (MIT)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Build Tool**: Vite 7
- **Testing**: Vitest, React Testing Library, Playwright, `jsqr` (dev test verification)
- **Hosting Target**: Cloudflare Pages

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Tools Reference](docs/TOOLS.md)
- [SEO & Metadata Decisions](docs/SEO.md)
- [CI/CD & Testing Guide](docs/CI.md)
- [Cloudflare Pages Deployment Guide](docs/DEPLOYMENT.md)
- [Privacy Policy](docs/PRIVACY.md) | [Terms of Use](docs/TERMS.md)
- [Accessibility Baseline](docs/audits/ACCESSIBILITY_BASELINE.md) | [Performance Baseline](docs/audits/PERFORMANCE_BASELINE.md)

## Getting Started

```bash
npm install
npm run dev
```

### Build & Quality Checks

```bash
npm run lint
npm run typecheck
npm run test -- --run
npm run build
npm run test:e2e
```

## License

[MIT](LICENSE)
