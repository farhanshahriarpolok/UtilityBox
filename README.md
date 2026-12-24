# UtilityBox

UtilityBox is an all-in-one, client-side online utility tools platform built with a feature-based modular architecture.

## Current Development Status

**Phase 0.4 — Base Project Scaffold Complete (In Progress / Pre-MVP).**

None of the eight planned MVP utility tools are implemented yet. This repository currently provides the application shell, routing, design token foundation, TypeScript/ESLint configuration, and Vitest/Playwright testing setup.

## Planned MVP Tools

1. Image Compressor (`src/features/tools/image-compressor/`)
2. Image Resizer (`src/features/tools/image-resizer/`)
3. QR Code Generator (`src/features/tools/qr-generator/`)
4. Word Counter (`src/features/tools/word-counter/`)
5. JSON Formatter (`src/features/tools/json-formatter/`)
6. Age Calculator (`src/features/tools/age-calculator/`)
7. Unit Converter (`src/features/tools/unit-converter/`)
8. Typing Speed Test (`src/features/tools/typing-speed-test/`)

## Technology Stack

- **UI & Routing**: React, TypeScript, React Router, Lucide React
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Build Tool**: Vite
- **Testing**: Vitest, React Testing Library, Playwright
- **Target Hosting**: Cloudflare Pages

## Project Structure

```text
UtilityBox/
├── public/                 # Static assets (favicon.svg, robots.txt)
├── src/
│   ├── app/                # Application entry, providers, and router
│   ├── components/         # Shared UI, layout, navigation, and common components
│   ├── config/             # Site and navigation configuration
│   ├── features/tools/     # Feature-based modules for each utility tool
│   ├── hooks/              # Shared React hooks
│   ├── lib/                # Third-party integrations and helpers
│   ├── pages/              # Route page components
│   ├── styles/             # Global styles and CSS design tokens
│   ├── test/               # Vitest setup and unit/integration tests
│   ├── types/              # Shared TypeScript types
│   └── utils/              # Pure utility functions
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

This initial scaffold includes baseline metadata (`<title>`, `<meta name="description">`, viewport, `favicon.svg`, and `robots.txt`). Because UtilityBox is currently a client-rendered SPA, prerendering or static site generation (SSG) is recorded as a future evaluation item.
