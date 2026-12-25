# UtilityBox CI/CD Guide

## Workflows

### 1. CI (`.github/workflows/ci.yml`)
Triggered on `push` and `pull_request` to `main` on Node.js 22 LTS:

- **Lint**: `npm run lint` (`eslint .`)
- **Typecheck**: `npm run typecheck` (`tsc --noEmit`)
- **Unit & Component Tests**: `npm run test -- --run` (`vitest --run`)
- **Production Build**: `npm run build` (`tsc --noEmit && vite build`) and uploads `dist/` artifact
- **Security Audit**: `npm audit --audit-level=high` (fails on high/critical advisories)

### 2. E2E (`.github/workflows/e2e.yml`)
Triggered on `push` and `pull_request` to `main`:

- Caches `~/.cache/ms-playwright` keyed by `package-lock.json`.
- Installs Chromium (`npx playwright install --with-deps chromium`).
- Runs `npm run test:e2e` with `NO_PROXY=127.0.0.1,localhost`.
- Uploads `playwright-report` on failure.

### 3. Dependabot (`.github/dependabot.yml`)
- Weekly grouped minor/patch updates for `npm` and `github-actions` (max 5 open PRs per ecosystem).

## Running Locally

```bash
npm run lint
npm run typecheck
npm run test -- --run
npm run build
NO_PROXY=127.0.0.1,localhost npm run test:e2e
npm audit --audit-level=high
```

## Recommended GitHub Branch Protection

Configure on `main` in **GitHub Repository Settings -> Rules / Branches**:
- Require a pull request before merging.
- Require status checks to pass (`Lint`, `Typecheck`, `Unit & Component Tests`, `Production Build`, `Security Audit`, `Playwright E2E`).
