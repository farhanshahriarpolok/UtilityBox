# UtilityBox

UtilityBox is an all-in-one, client-side online utility tools platform built with a feature-based modular architecture.

## Current Development Status

**Phase 2.1 — Shared Tool Architecture & Image Compressor Implemented.**

- **Available**: Image Compressor (`/tools/image-compressor`)
- **Planned (Coming Soon placeholders)**: Image Resizer, QR Code Generator, Word Counter, JSON Formatter, Age Calculator, Unit Converter, Typing Speed Test.

## Planned MVP Tools

1. **Image Compressor** (`src/features/tools/image-compressor/`) — **Available**
2. Image Resizer (`src/features/tools/image-resizer/`) — Planned
3. QR Code Generator (`src/features/tools/qr-generator/`) — Planned
4. Word Counter (`src/features/tools/word-counter/`) — Planned
5. JSON Formatter (`src/features/tools/json-formatter/`) — Planned
6. Age Calculator (`src/features/tools/age-calculator/`) — Planned
7. Unit Converter (`src/features/tools/unit-converter/`) — Planned
8. Typing Speed Test (`src/features/tools/typing-speed-test/`) — Planned

## Technology Stack

- **UI & Routing**: React, TypeScript, React Router, Lucide React
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Build Tool**: Vite (with route-level `React.lazy` code splitting for tools)
- **Testing**: Vitest, React Testing Library, Playwright
- **Target Hosting**: Cloudflare Pages

## Project Structure

```text
UtilityBox/
├── public/                 # Static assets (favicon.svg, robots.txt)
├── src/
│   ├── app/                # Application entry, providers, and router
│   ├── components/         # Shared UI, layout, navigation, and tool shell components
│   ├── config/             # Site, navigation, and centralized tool registry
│   ├── features/tools/     # Feature-based modules for each utility tool
│   ├── hooks/              # Shared React hooks (theme, document title)
│   ├── pages/              # Route page components and lazy tool pages
│   ├── styles/             # Global styles and CSS design tokens
│   ├── test/               # Vitest setup and unit/component tests
│   ├── types/              # Shared TypeScript types
│   └── utils/              # Pure utility functions (byte formatting, blob download)
├── tests/e2e/              # Playwright end-to-end tests
└── .github/workflows/      # Future CI/CD workflow definitions
```

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Linting & Typechecking

```bash
npm run lint
npm run typecheck
```

### Testing

```bash
# Run unit/component tests once
npm run test -- --run

# Run unit/component tests in watch mode
npm run test:watch

# Run Playwright end-to-end tests
npm run test:e2e
```

## SEO Note

Individual tool routes update `document.title` and `<meta name="description">` dynamically on navigation. Because UtilityBox is currently a client-rendered SPA, prerendering or static site generation (SSG) remains a future evaluation item prior to public launch.
