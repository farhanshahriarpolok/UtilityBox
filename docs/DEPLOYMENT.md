# UtilityBox Deployment Guide (Cloudflare Pages)

## Prerequisites

- A Cloudflare account with Cloudflare Pages enabled.
- GitHub repository `farhanshahriarpolok/UtilityBox` connected via the Cloudflare Pages GitHub App.

## Build Configuration

- **Framework preset**: Vite (or None)
- **Production branch**: `main`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Node.js version**: `22` (set `NODE_VERSION=22` in Cloudflare Pages environment variables, matching CI).
- **Additional environment variables**: None required.

## SPA Routing (`public/_redirects`)

`public/_redirects` configures:

```text
/*    /index.html   200
```

Cloudflare Pages serves existing static files (`/assets/*`, `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, `/.well-known/security.txt`) before applying the `/*` fallback, so deep links such as `/tools/image-compressor` resolve cleanly without swallowing static assets.

## Security Headers & CSP (`public/_headers`)

`public/_headers` applies `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy` to all routes.

- **Why `script-src 'self'` works**: Pre-render theme initialization is loaded from `public/theme-init.js` rather than an inline `<script>`, avoiding `'unsafe-inline'` for scripts.
- **Why `img-src 'self' data: blob:`**: Image Compressor and Image Resizer preview/export `blob:` URLs, and QR Code Generator renders PNG `data:` URLs.
- **Why `connect-src 'self' data:`**: QR Code Generator converts its generated PNG `data:` URL to a `Blob` via `fetch(dataUrl)` for file download.

## Preview vs. Production Deployments

- **Pull Requests**: Cloudflare Pages automatically builds preview URLs for PRs against `main`.
- **Production**: Merging or pushing to `main` triggers the production deployment.

## Rollback

In the Cloudflare Dashboard: **Workers & Pages -> UtilityBox -> Deployments**, select a previous successful deployment, and click **Rollback to this deployment**.

## Post-Deploy Checklist

1. Update the placeholder domain `https://utilitybox.pages.dev` across `index.html`, `public/robots.txt`, `public/sitemap.xml`, `src/lib/seo.ts`, and `docs/SEO.md` if using a custom domain.
2. Update `public/.well-known/security.txt` contact details if a dedicated security email is added.
3. Verify live headers:

```bash
curl -sI https://<your-domain>/
```

Expected headers include `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin`, and `content-security-policy`.

## Known Limitations

- UtilityBox is a client-rendered SPA (no SSR). Search engines that do not execute JavaScript receive the root `index.html` metadata unless prerendering is added later (see `docs/SEO.md`).
