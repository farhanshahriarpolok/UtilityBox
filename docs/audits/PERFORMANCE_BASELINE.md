# UtilityBox Performance Baseline Audit

- **Date**: 2026-12-25
- **Target**: Production build (`dist/`) served locally at `http://127.0.0.1:4173` with `public/_headers` CSP enabled
- **Tool**: `lighthouse@13.9.1` (mobile preset, Playwright Chromium CDP `port 9222`)
- **Reproduction**:
  ```bash
  npm run build
  # Serve dist/ on http://127.0.0.1:4173 and run Lighthouse 13.9.1 mobile audit against Chromium CDP
  ```

## Measured Mobile Scores

| Route | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 80 | 96 | 100 | 100 | 1.2 s | 0 | 880 ms |
| `/tools/image-compressor` | 85 | 96 | 100 | 100 | 3.9 s | 0 | 220 ms |
| `/tools/typing-speed-test` | 77 | 96 | 100 | 100 | 3.8 s | 0 | 470 ms |

## Bundle Summary (`npm run build`)

- `dist/index.html`: `1.48 kB` (`0.53 kB` gzip)
- `dist/assets/index-*.css`: `31.54 kB` (`6.26 kB` gzip)
- Main entry JS (`dist/assets/index-*.js`): `378.63 kB` (`116.30 kB` gzip)
- Lazy tool chunks: `5.47 kB` – `35.82 kB` raw (`1.94 kB` – `12.95 kB` gzip)

## Phase 4.2 Optimization Candidates

1. **Lazy-route LCP on tool pages (`3.8 s` – `3.9 s` simulated mobile)**:
   - Tool routes currently fetch the main bundle first and then dynamically import the lazy tool chunk sequentially. Preloading tool chunks on link hover/focus (`onMouseEnter`/`onFocus`) or using Vite `manualChunks` for `react-router` / `lucide-react` can reduce waterfall latency.
2. **Main-thread TBT on `/` (`880 ms` simulated mobile)**:
   - Split `react-router` and `lucide-react` into vendor chunks or trim unused Lucide icon imports if bundle size grows.
3. **Production caching headers**:
   - Cloudflare Pages automatically serves `/assets/*` with long-lived immutable cache headers; verify `Cache-Control` on live deployment in Phase 4.2.
