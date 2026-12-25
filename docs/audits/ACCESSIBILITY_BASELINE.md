# UtilityBox Accessibility Baseline Audit

- **Date**: 2026-12-25
- **Target**: Production build (`dist/`) served locally at `http://127.0.0.1:4173` with `public/_headers` CSP enabled
- **Tool**: `axe-core@4.14.1` via Playwright Chromium (`bypassCSP: true` for audit script injection)
- **Reproduction**:
  ```bash
  npm run build
  # Serve dist/ on http://127.0.0.1:4173 and execute axe.run(document) on all 13 routes
  ```

## Summary by Route

| Route | Critical | Serious | Moderate | Minor | Violations |
| --- | --- | --- | --- | --- | --- |
| `/` | 0 | 8 | 0 | 0 | `color-contrast` (8) |
| `/tools` | 0 | 8 | 1 | 0 | `color-contrast` (8), `heading-order` (1) |
| `/categories` | 0 | 8 | 0 | 0 | `color-contrast` (8) |
| `/tools/image-compressor` | 0 | 5 | 0 | 0 | `color-contrast` (4), `label-content-name-mismatch` (1) |
| `/tools/image-resizer` | 0 | 5 | 0 | 0 | `color-contrast` (4), `label-content-name-mismatch` (1) |
| `/tools/qr-generator` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/tools/word-counter` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/tools/json-formatter` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/tools/age-calculator` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/tools/unit-converter` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/tools/typing-speed-test` | 0 | 4 | 0 | 0 | `color-contrast` (4) |
| `/privacy` | 0 | 0 | 0 | 0 | None |
| `/terms` | 0 | 0 | 0 | 0 | None |

## Findings & Phase 4.2 Remediation Candidates

1. **Critical (0)**: No critical accessibility violations found across any route.
2. **Serious — `color-contrast` (`ToolCard` / `Badge` status text)**:
   - `--color-success` (`#16a34a`) on `#ffffff` / `--color-success-soft` (`#f0fdf4`) and `--color-primary` on `--color-primary-soft` fall below 4.5:1 for small `text-xs` labels (`Available`, `Browser-Based Utility Suite`). Darken light-mode `--color-success` text token (e.g., `#15803d`) in Phase 4.2.
3. **Serious — `label-content-name-mismatch` (`FileDropzone`)**:
   - The dropzone `role="button"` uses `aria-label="Upload image. Accepted formats: ..."` which does not contain its visible text `"Drag and drop an image here, or browse files"`. Align `aria-label` or use `aria-labelledby` + `aria-describedby` in Phase 4.2.
4. **Moderate — `heading-order` (`/tools`)**:
   - `ToolCard` renders `<h3>` directly under `<h1>` on `/tools` without an `<h2>` section heading. Add a visually-hidden or visible `<h2>` for the directory grid in Phase 4.2.
