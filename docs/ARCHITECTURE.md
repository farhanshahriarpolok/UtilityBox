# UtilityBox Architecture

## Overview

UtilityBox is a client-side React + TypeScript single-page application (SPA) built with Vite and Tailwind CSS v4. Every utility runs in the browser without a traditional backend or database.

## Routing & Code Splitting

- `src/app/router.tsx` configures React Router `createBrowserRouter` with `RootLayout` as the shared shell.
- All eight utility tools are code-split via `React.lazy` + `Suspense` wrappers in `src/pages/tools/Lazy*Page.tsx` with `ToolRouteFallback` (`src/components/tools/ToolRouteFallback.tsx`).
- `src/lib/seo.ts` and `src/hooks/useDocumentTitle.ts` (`useRouteMeta` in `RootLayout` and `useDocumentTitle` in `ToolPageLayout`) update `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, and Twitter tags on route transitions.

## Centralized Tool Registry

- `src/config/tools.ts` is the single source of truth for all 8 MVP tools (`TOOLS`) and 5 categories (`TOOL_CATEGORIES`).
- `HomePage`, `ToolsPage`, `CategoriesPage`, `Footer`, `ToolPageLayout`, and `src/lib/seo.ts` all consume this registry directly.

## Shared Tool Components & Utilities

- `ToolPageLayout` (`src/components/tools/ToolPageLayout.tsx`): Breadcrumbs, tool header/badges, main workspace, usage steps, privacy note, and related tools.
- `FileDropzone` (`src/components/tools/FileDropzone.tsx`): Accessible drag-and-drop and keyboard-operable file picker with replace/remove controls.
- `ToolStatusBanner` (`src/components/tools/ToolStatusBanner.tsx`): Accessible `role="alert"` / `role="status"` feedback banners.
- `src/utils/formatBytes.ts` and `src/utils/download.ts`: Pure byte/delta formatting and Blob download helpers.

## State, Processing & Cleanup Discipline

- State is kept local to React components and URL query parameters (`useSearchParams` in `ToolsPage`).
- **Image tools** (`image-compressor`, `image-resizer`) use `AbortController` + monotonic request IDs to discard stale async completions, validate magic bytes + MIME types, enforce `20 MB` / `40 MP` limits, close `ImageBitmap` instances, reset canvas dimensions in `finally` blocks, and revoke `blob:` object URLs on replacement, reset, and unmount.
- **Timers** (`typing-speed-test`, copy feedback timers) are stored in refs and cleared on reset, completion, and unmount.
