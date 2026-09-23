# Petals Learn

A calm, themeable learning space — Bloom Space dashboard, courses catalog, streaks, analytics, 18 palettes + Stargaze night mode.

## Stack

React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS 4. Hash routing (no server routes), local state + `localStorage`, no backend.

## Quickstart

```bash
cp .env.example .env
npm ci
npm run dev
```

## Scripts

| Script                                     | Purpose                 |
| ------------------------------------------ | ----------------------- |
| `npm run dev`                              | local dev               |
| `npm run build`                            | `tsc -b` + `vite build` |
| `npm run typecheck`                        | types only              |
| `npm run lint`                             | oxlint                  |
| `npm run test` / `test:watch` / `coverage` | vitest                  |
| `npm run format` / `format:check`          | prettier                |
| `npm run preview`                          | preview `dist/`         |
| `npm run doctor`                           | react-doctor scan       |

CI (`.github/workflows/ci.yml`) runs typecheck + lint + format:check + test + build on every PR.

## Architecture

See `ARCHITECTURE.md`. Layers: `core → hooks → ui → layout → features → App`. Path alias `@/*` → `src/*`. Each feature owns its slice; shared UI lives in `ui/primitives`.

## Env

Frontend-only. See `.env.example`:

- `VITE_APP_NAME`, `VITE_DEFAULT_PALETTE`, `VITE_ENABLE_STARGAZE`, `VITE_LOG_LEVEL`
- Validated in `src/modules/core/config/env.ts:1`

## Production notes

- Errors: per-view `ErrorBoundary` (`src/modules/ui/primitives/ErrorBoundary.tsx:1`) + root boundary in `src/main.tsx:1`, global `error`/`unhandledrejection` hooks, leveled `logger` (`src/modules/core/utils/logger.ts:1`).
- Perf: eager default dashboard + lazy secondary routes (`src/App.tsx:1`), optimized local hero/sidebar artwork, non-blocking font loading, `vendor`/`motion` manual chunks (`vite.config.ts:1`), Web Vitals reporter (`src/modules/core/utils/webVitals.ts:1`).
- Shipping: SEO/OG meta + `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, security headers (`vercel.json:1`, `netlify.toml:1`).
