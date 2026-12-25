# UtilityBox SEO & Metadata Decisions

## Placeholder Domain

Until Cloudflare Pages deployment establishes the production domain in Phase 4.2, UtilityBox uses:

`https://utilitybox.pages.dev`

### Files Containing the Placeholder Domain

Update all of these locations once the final production domain or custom domain is confirmed:

1. `index.html` (`<link rel="canonical">`, `og:url`)
2. `public/robots.txt` (`Sitemap:` directive)
3. `public/sitemap.xml` (`<loc>` entries)
4. `src/lib/seo.ts` (`PLACEHOLDER_SITE_ORIGIN`)
5. `docs/SEO.md`
6. `docs/DEPLOYMENT.md`

## Per-Route Metadata Strategy

- `src/lib/seo.ts` defines `ROUTE_META` for all static routes (`/`, `/tools`, `/categories`, `/about`, `/contact`, `/privacy`, `/terms`) and resolves `/tools/:slug` dynamically from `src/config/tools.ts`.
- `useRouteMeta()` in `src/components/layout/RootLayout.tsx` (and `useDocumentTitle()` in `src/components/tools/ToolPageLayout.tsx`) updates `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:*`), and Twitter Card (`twitter:*`) tags on every route transition using plain DOM APIs—no external metadata library required.

## SPA SEO Limitations & Prerendering Evaluation

UtilityBox is a client-rendered React + Vite SPA:

- **Limitation**: Initial HTTP responses for subroutes serve the same `dist/index.html` shell via Cloudflare Pages `_redirects` (`/* /index.html 200`). Crawlers that do not execute JavaScript see the root `<title>` and `<meta name="description">` rather than route-specific metadata.
- **Evaluated Options**:
  - `react-snap`: Unmaintained for modern React 19 / Vite builds; fragile Puppeteer assumptions.
  - `vite-plugin-prerender`: Adds build-time headless browser coupling and maintenance overhead.
  - **Custom Playwright prerender script**: Cleanest low-dependency option for a small fixed route set (~15 routes) since Playwright is already in `devDependencies`, though it requires maintaining static HTML snapshots alongside `_redirects`.
  - `vike`: Full SSR/SSG framework migration; violates the lightweight React + Vite SPA scope.
- **Decision**: Do **not** add heavy prerendering or SSR/SSG in Phase 4.1. Re-evaluate a lightweight Playwright static-route prerender script post-launch if organic search indexing requires route-specific raw HTML.

## Structured Data (JSON-LD)

No JSON-LD structured data was added in Phase 4.1. Adding synthetic `FAQPage`, `Product`, or `SoftwareApplication` ratings without real user reviews or Q&A content would be misleading.
