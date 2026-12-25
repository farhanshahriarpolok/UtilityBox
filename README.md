# UtilityBox

UtilityBox is an all-in-one, client-side online utility tools platform built with a feature-based modular architecture.

## Current Development Status

**Phase 3.1 — All Eight MVP Utility Tools Implemented (Ready for Final Review).**

All eight MVP tools run locally in the browser with route-level `React.lazy` code splitting:

1. **Image Compressor** (`/tools/image-compressor`) — Available
2. **Image Resizer** (`/tools/image-resizer`) — Available
3. **QR Code Generator** (`/tools/qr-generator`) — Available
4. **Word Counter** (`/tools/word-counter`) — Available
5. **JSON Formatter** (`/tools/json-formatter`) — Available
6. **Age Calculator** (`/tools/age-calculator`) — Available
7. **Unit Converter** (`/tools/unit-converter`) — Available
8. **Typing Speed Test** (`/tools/typing-speed-test`) — Available

## Technology Stack

- **UI & Routing**: React, TypeScript, React Router, Lucide React
- **QR Rendering**: `qrcode` (MIT)
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Build Tool**: Vite (with route-level `React.lazy` code splitting for every tool)
- **Testing**: Vitest, React Testing Library, Playwright, `jsqr` (dev test verification)
- **Target Hosting**: Cloudflare Pages

## Project Structure

```text
UtilityBox/
├── public/                 # Static assets (favicon.svg, robots.txt)
├── src/
│   ├── app/                # Application entry, providers, and router
│   ├── components/         # Shared UI, layout, navigation, and tool shell components
│   ├── config/             # Site, navigation, and centralized tool registry
│   ├── features/tools/     # Feature-based modules for all 8 utility tools
│   ├── hooks/              # Shared React hooks (theme, document title)
│   ├── pages/              # Route page components and lazy tool wrappers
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
