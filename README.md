<div align="center">

  <img src="./public/favicon.svg" alt="Petals logo" width="72" height="72" />

  <h1>Petals Learn</h1>

  <p><strong>A calm, themeable learning space.</strong><br />
  Bloom Space dashboard, courses catalog, streaks, analytics, quiz builder — with 18 palettes + Stargaze night mode.</p>

  <p>
    <a href="https://github.com/helvetiche/petals/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/helvetiche/petals/ci.yml?branch=main&label=CI&logo=github&style=flat-square" alt="CI" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/github/license/helvetiche/petals?style=flat-square" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=20232A&style=flat-square" alt="React 19" />
    <img src="https://img.shields.io/badge/typescript-strict-3178C6?logo=typescript&logoColor=white&style=flat-square" alt="TypeScript strict" />
    <img src="https://img.shields.io/badge/vite-8-646CFF?logo=vite&logoColor=white&style=flat-square" alt="Vite 8" />
    <img src="https://img.shields.io/badge/tailwind-4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white&style=flat-square" alt="Node >=20" />
  </p>

  <p>
    <a href="#quickstart"><strong>Quickstart</strong></a>
    &nbsp;·&nbsp;
    <a href="./ARCHITECTURE.md">Architecture</a>
    &nbsp;·&nbsp;
    <a href="./CONTRIBUTING.md">Contributing</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/helvetiche/petals/issues/new/choose">Report bug</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/helvetiche/petals/issues/new/choose">Request feature</a>
  </p>

</div>

---

## Why Petals

Most learning apps are noisy dashboards bolted onto a CMS. Petals is the opposite: a **quiet, garden-like study surface** that is fast by default, themeable to the pixel, and structured so any feature can be replaced without touching the rest.

- **No backend required.** Hash routing, local state + IndexedDB for saved work. Clone it, `npm run dev`, it works — offline-capable static build ships to Vercel, Netlify, or Capacitor.
- **Theme engine, not a toggle.** 18 hand-tuned palettes plus a Stargaze night-sky layer with adjustable depth. Palette choice, favicon, and pre-paint background all stay in sync — no light-flash on reload.
- **Built like a product, structured like a library.** Strict layers (`core → hooks → ui → layout → features → App`), ~110 small modules, zero circular imports, per-view error boundaries.

> If you only read one more file, read [`ARCHITECTURE.md`](./ARCHITECTURE.md) — it documents every layer, decision, and verification gate.

<details>
<summary><strong>Table of contents</strong> (click to expand)</summary>

- [Showcase](#showcase)
- [Features](#features)
- [Built with](#built-with)
- [Quickstart](#quickstart)
- [Usage](#usage)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Quality gates](#quality-gates)
- [Performance](#performance)
- [Theming](#theming)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

</details>

## Showcase

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./public/card.webp" alt="Petals dashboard card" width="100%" />
      <br /><sub><strong>Bloom Space dashboard</strong> — continue-learning card, streaks, and analytics in one calm view.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./public/cell-diagram.jpg" alt="Course artwork — cell structure" width="100%" />
      <br /><sub><strong>Course artwork</strong> — every course ships JPG + AVIF 360/600w responsive sets.</sub>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <img src="./public/courses/course-quadratic-equations.jpg" alt="Quadratic Equations course cover" width="100%" />
      <br /><sub>Mathematics — Quadratic Equations</sub>
    </td>
    <td valign="top">
      <img src="./public/courses/course-poetry-close-reading.jpg" alt="Poetry close reading course cover" width="100%" />
      <br /><sub>Literature — Poetry Close Reading</sub>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <img src="./public/courses/course-cell-structure.jpg" alt="Cell structure course cover" width="100%" />
      <br /><sub>Biology — Cell Structure</sub>
    </td>
    <td valign="top">
      <img src="./public/courses/course-calculus-foundations.jpg" alt="Calculus foundations course cover" width="100%" />
      <br /><sub>Mathematics — Calculus Foundations</sub>
    </td>
  </tr>
</table>

> Screenshots are the real checked-in artwork under [`public/`](./public). No mockups — what you see is what ships.

## Features

| Area                      | What you get                                                                                                                                     | Where it lives                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| **Bloom Space dashboard** | Continue-learning card, search, streak heatmap, analytics, courses grid                                                                          | `src/modules/features/dashboard/`             |
| **Courses catalog**       | Filterable / sortable grid, toolbar, peek drawer with syllabus + stats                                                                           | `src/modules/features/courses/`               |
| **Quiz Builder**          | Canva-style full-page builder: multiple-choice, identification, true/false, matching; validation, autosave, My-quizzes shelf, JSON export/import | `src/modules/features/builder/`               |
| **Library (My Shelf)**    | Saved courses shelf with memoized filtering                                                                                                      | `src/modules/features/library/`               |
| **Streaks**               | Year-selectable streak data, deterministic props-driven rendering                                                                                | `src/modules/hooks/useStreakData.ts`          |
| **Theming**               | 18 palettes in warm / cool / violet families + Stargaze night mode with 0–100 depth                                                              | `src/modules/core/constants/paletteGroups/`   |
| **Navigation**            | Hash routing (`#/garden`, `#/builder`), sidebar + mobile drawer, skip-link + focus management                                                    | `src/modules/features/navigation/`            |
| **Resilience**            | Per-view `ErrorBoundary` + root boundary, global error hooks, leveled logger                                                                     | `src/modules/ui/primitives/ErrorBoundary.tsx` |
| **Observability**         | Zero-dependency Web Vitals (LCP / CLS / INP), validated frontend env                                                                             | `src/modules/core/utils/webVitals.ts`         |

<details>
<summary><strong>Views at a glance</strong></summary>

| Label    | Hash route                                   | Loading                       |
| -------- | -------------------------------------------- | ----------------------------- |
| Garden   | `#/garden` (default, eager)                  | In initial chunk for fast LCP |
| Explore  | `#/explore`                                  | Lazy                          |
| My Shelf | `#/my shelf`                                 | Lazy                          |
| Builder  | `#/builder` (hidden route, no sidebar entry) | Eager overlay page            |
| Settings | `#/settings`                                 | Lazy                          |
| Profile  | `#/profile`                                  | Lazy                          |

</details>

## Built with

| Layer    | Technology                                                                                                  | Notes                                                     |
| -------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| UI       | [React 19](https://react.dev/) + [Motion](https://motion.dev/) (`motion` package)                           | `LazyMotion` + `MotionConfig reducedMotion="user"`        |
| Language | [TypeScript](https://www.typescriptlang.org/) (`strict: true`)                                              | `tsc -b` enforced in CI                                   |
| Build    | [Vite 8](https://vite.dev/)                                                                                 | Relative `base: "./"` for Vercel / Netlify / Capacitor    |
| Styling  | [Tailwind CSS 4](https://tailwindcss.com/) (`@tailwindcss/vite`)                                            | Token-split CSS: tokens, base, surfaces, stargaze, motion |
| Icons    | [@phosphor-icons/react](https://phosphoricons.com/)                                                         | Sidebar + feature icons                                   |
| Utils    | [clsx](https://github.com/lukeed/clsx) + [tailwind-merge](https://github.com/dcastil/tailwind-merge)        | Single `cn()` in `src/lib/utils.ts`                       |
| Quality  | [Vitest](https://vitest.dev/) · [oxlint](https://oxc.rs/) · [Prettier](https://prettier.io/)                | 23+ tests on pure `core/`                                 |
| Deploy   | [Vercel](https://vercel.com/) · [Netlify](https://www.netlify.com/) · [Capacitor](https://capacitorjs.com/) | Security headers + immutable asset caching                |

## Quickstart

**Prerequisites:** Node.js `>= 20`, npm `10+`.

```bash
# 1. Configure environment
cp .env.example .env

# 2. Install dependencies
npm ci

# 3. Start developing
npm run dev
```

Open http://localhost:5173 — the app boots to `#/garden` with zero backend setup.

**Production build:**

```bash
npm run build    # tsc -b + vite build → dist/
npm run preview  # preview dist/ locally
```

**Mobile (Capacitor):**

```bash
npm run build:mobile  # build + npx cap sync
```

## Usage

### Everyday flows

```bash
# Type-check, lint, format, test, build — the full pre-push gate
npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build

# Watch mode for tests while building a feature
npm run test:watch

# Scan React health (lint, a11y, bundle, architecture)
npm run doctor
```

### Adding a feature (example: Assessments)

1. Create `src/modules/features/assessments/AssessmentsView/{AssessmentsView.tsx,index.ts}`
2. Export via `src/modules/features/assessments/index.ts`
3. Import in `src/App.tsx` and add a branch in the `activeNav` switch — no other files touched
4. Reuse `core/types`, `hooks`, `ui/primitives` — never import another feature

Full rules: [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Configuration

Frontend-only. Copy [`.env.example`](./.env.example) to `.env`; validated once in [`src/modules/core/config/env.ts`](./src/modules/core/config/env.ts).

| Variable         | Default | Purpose                                                                   |
| ---------------- | ------- | ------------------------------------------------------------------------- |
| `VITE_LOG_LEVEL` | `warn`  | `debug` \| `info` \| `warn` \| `error` — controls leveled `logger` output |

Invalid values fall back safely — the app never crashes on bad env.

## Scripts

| Script                                     | Purpose                        |
| ------------------------------------------ | ------------------------------ |
| `npm run dev`                              | Local dev server               |
| `npm run build`                            | `tsc -b` + `vite build`        |
| `npm run typecheck`                        | Types only (`tsc -b --pretty`) |
| `npm run lint`                             | `oxlint`                       |
| `npm run test` / `test:watch` / `coverage` | Vitest run / watch / coverage  |
| `npm run format` / `format:check`          | Prettier write / check         |
| `npm run preview`                          | Preview `dist/`                |
| `npm run doctor`                           | `react-doctor` scan            |
| `npm run build:mobile` / `cap:sync`        | Capacitor sync                 |

CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) runs `typecheck → lint → format:check → test → build` on every push to `main` and every PR.

## Architecture

Strictly layered, domain-isolated. No file over ~240 lines. Full documentation in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

```mermaid
flowchart LR
    Core["core\ntypes · data · utils\n(pure, tested)"] --> Hooks["hooks\nusePalette · useCourses\nuseStargaze"]
    Hooks --> UI["ui/primitives\nCard · Badge · ErrorBoundary"]
    UI --> Layout["layout\nAppShell · Background\nPageHeader"]
    Layout --> Features["features\ndashboard · courses\nbuilder · settings"]
    Features --> App["App.tsx\nthin orchestrator"]
```

| Principle             | How it's enforced                                                               |
| --------------------- | ------------------------------------------------------------------------------- |
| Single responsibility | One reason to change per file; editors, cards, toolbars isolated                |
| Zero circular deps    | `core → hooks → ui → layout → features → App`; features never import each other |
| Error isolation       | `ErrorBoundary` per feature + root boundary in `src/main.tsx`                   |
| Pure core             | No side effects in `core/`; covered by `*.test.ts`                              |
| Typed contracts       | `Palette`, `Course`, `StreakCell`, `Quiz` enforced across boundaries            |
| Refactor-safe imports | Path alias `@/*` → `src/*` via `vite.config.ts` + `tsconfig.app.json`           |

## Project structure

```
src/
├── App.tsx                     # thin orchestrator (~120 lines)
├── ActiveView.tsx              # lazy route map (Dashboard eager, rest lazy)
├── main.tsx                    # root ErrorBoundary + global error hooks
├── lib/utils.ts                # cn() — one shared utility
├── styles/                     # tokens, base, surfaces, stargaze, motion
└── modules/
    ├── core/                   # PURE, no React — types, data, constants, utils
    │   ├── types/              # Course, Palette, Quiz, StreakCell, …
    │   ├── data/courseGroups/  # biology, mathematics, literature
    │   ├── constants/paletteGroups/ # warm, cool, violet (18 palettes)
    │   └── utils/              # palette, favicon, logger, webVitals, storage
    ├── hooks/                  # usePalette, useCourses, useStreakData, …
    ├── ui/primitives/          # Card, Badge, ProgressBar, Butterfly, …
    ├── layout/                 # AppShell, Background, PageHeader
    └── features/               # dashboard, courses, builder, library,
                                # settings, navigation, profile, placeholder
public/
├── favicon.svg                 # theme-aware flower mark
├── card.webp / card.svg        # dashboard artwork
├── cell-diagram.avif / .jpg   # course artwork
└── courses/                    # 6 courses × (jpg + 360/600w AVIF)
```

## Quality gates

| Gate         | Command                | Status                                          |
| ------------ | ---------------------- | ----------------------------------------------- |
| Types        | `npm run typecheck`    | Must be green (`strict: true`)                  |
| Lint         | `npm run lint`         | Zero warnings (`oxlint`)                        |
| Format       | `npm run format:check` | Must pass (Prettier)                            |
| Tests        | `npm run test`         | Vitest across `core` utils / constants / config |
| Build        | `npm run build`        | Must be green                                   |
| React health | `npm run doctor`       | `react-doctor` scan                             |

## Performance

- **Route splitting:** default dashboard is eager; secondary routes lazy with `Suspense` + skeleton fallback.
- **Chunking:** `vendor` (React) / `motion` manual chunks in [`vite.config.ts`](./vite.config.ts); no sourcemaps in prod.
- **Images:** local hero/sidebar artwork optimized; course covers ship as JPG with AVIF `srcSet` via a single shared helper (`courses/courseImage.ts`).
- **Fonts:** self-hosted woff2 (latin + latin-ext subsets) bundled in `src/assets/fonts` — no CDN, so offline loads and the APK keep the real typography.
- **Storage:** IndexedDB for saved work (drafts, images), `localStorage` only for the handful of values the pre-paint theme script reads synchronously.
- **Pre-paint theme:** blocking inline script in [`index.html`](./index.html) restores palette + Stargaze before first paint — no theme flash.
- **Shipping:** SEO/OG/Twitter meta, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, security headers (`vercel.json`, `netlify.toml`).

## Theming

18 palettes across three families, plus Stargaze night mode (depth `0–100`, persisted to `localStorage`).

| Family | Palettes                                                                                 |
| ------ | ---------------------------------------------------------------------------------------- |
| Warm   | blush-sage (default), peach-moss, lavender-clay, sunset-coral, desert-sand, sunset-amber |
| Cool   | sky-stone, arctic-frost, forest-moss, ocean-teal, charcoal-mint, nordic-slate            |
| Violet | deep-violet, plum-noir, midnight-indigo, obsidian-violet, berry-wine, lavender-dream     |

Switching purges stale CSS vars, re-applies favicon colors, and updates `theme-color` — tab icon always matches the theme.

## Roadmap

- [x] Bloom Space dashboard + streaks + analytics
- [x] Courses catalog with peek drawer + syllabus
- [x] Quiz Builder (4 question types, validation, persistence)
- [x] 18 palettes + Stargaze night mode
- [x] CI gates + production hardening (headers, SEO, PWA manifest)
- [x] Builder: JSON import / export
- [ ] Builder: share links
- [ ] Spaced-repetition practice mode
- [ ] E2E coverage (Playwright) + visual regression for themes
- [ ] Public demo deployment link

See [open issues](https://github.com/helvetiche/petals/issues) for proposed features and known limitations.

## Contributing

Contributions are welcome — small, scoped PRs beat large ones.

1. `cp .env.example .env` then `npm ci`.
2. Branch from `main`; keep changes to one domain slice.
3. Follow layers: `core → hooks → ui → layout → features → App`.
4. Run before pushing: `npm run typecheck && npm run lint && npm run format && npm run test && npm run build`.
5. Add/extend a `*.test.ts` for pure `core/` changes.

Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) first. By participating you agree to keep the space respectful and calm — like the app itself.

## License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for details.

Copyright (c) 2026 Petals.

## Acknowledgments

- [Best-README-Template](https://github.com/othneildrew/Best-README-Template) and [awesome-readme](https://github.com/matiassingers/awesome-readme) for README structure conventions.
- [Phosphor Icons](https://phosphoricons.com/), [Tailwind CSS](https://tailwindcss.com/), [Motion](https://motion.dev/), [Vite](https://vite.dev/) — the core visual and build stack.
- Course and dashboard artwork in [`public/`](./public) is part of this repo; Poppins, Geist Mono and Newsreader are self-hosted from [`src/assets/fonts`](./src/assets/fonts) (SIL Open Font License).

---

<div align="center">
  <sub>Built with care in the garden. If Petals helped you study calmer, consider starring it.</sub>
  <br />
  <a href="#petals-learn">Back to top ↑</a>
</div>
