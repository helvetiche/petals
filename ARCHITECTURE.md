# Architecture — Super Modular

Refactored from a 1,756-line monolithic `App.tsx` into a **strictly layered, domain-isolated** system.

## Why this helps reliability & maintainability

- **Single responsibility per file** — all `src/` modules < 250 lines, one reason to change
- **Zero circular deps** — `core → hooks → ui → layout → features → App`, App never imports internals
- **Error isolation** — `ErrorBoundary` per feature + root boundary prevents cascade failures
- **Pure core** — data/constants/utils have no side-effects, covered by vitest
- **Typed contracts** — `Palette`, `Course`, `StreakCell` enforced across boundaries, `strict: true`
- **Path alias `@/*`** — enforced via `vite.config.ts:14` + `tsconfig.app.json:12`, no relative spaghetti

## Layers

```
src/
├── lib/utils.ts                # cn() — one shared utility
├── App.tsx                     # thin orchestrator (~120 lines)
├── ActiveView.tsx              # lazy route map (Dashboard eager, rest lazy)
├── styles/                     # split CSS: tokens, base, surfaces, stargaze, motion
│   └── index.css imports all five
├── modules/
│   ├── core/                   # PURE, no React
│   │   ├── types/              # Course, Palette, NavItem, StreakCell
│   │   ├── config/env          # validated VITE_* frontend env
│   │   ├── constants/
│   │   │   ├── palettes.ts             # re-export — source in paletteGroups/{warm,cool,violet}.ts
│   │   │   ├── stargaze.ts             # night logic — skies data in stargazeSkies.ts
│   │   ├── data/
│   │   │   ├── courses.ts              # re-export — source in courseGroups/{biology,mathematics,literature}.ts
│   │   └── utils/              # palette/nav/favicon/logger/webVitals (storage-safe, tested)
│   ├── hooks/                  # Stateful logic over core
│   │   ├── usePalette          # persistence + DOM vars, storage try/catch
│   │   ├── useCourses          # useCourseFilter + useDashboardCourseFilter (memoized)
│   │   └── useStreakData       # year selection, memo
│   ├── ui/primitives/          # Dumb, reusable
│   │   ├── ErrorBoundary       # per-feature isolation
│   │   ├── Card, Badge, ProgressBar, Butterfly
│   ├── layout/                 # Shell chrome
│   │   ├── Background          # decorative gradients + grid + noise (no logic)
│   │   ├── PageHeader          # page title (left-aligned) + butterfly on Dashboard
│   │   └── AppShell            # composes Background + Sidebar + PageHeader + floating mobile menu + main
│   └── features/               # DOMAIN SLICES — never import each other
│       ├── builder/
│       │   ├── quizIds / quizValidation / quizStorage / quizFactory (re-export shim)
│       │   ├── quizDb / quizTransfer / quizImage   (IndexedDB, export-import, crop)
│       │   └── BuilderView/
│       │       ├── QuestionEditors/ # MultipleChoice, Identification, TrueFalse, Matching + editorShared
│       │       └── QuestionCanvas, SeedlingStrip, ToolsSidebar, BuilderPreview, BuilderTopBar
│       ├── navigation/         # DesktopSidebar, MobileDrawer
│       ├── dashboard/          # SearchBar, ContinueCard, StreakSection, AnalyticsCard, CoursesGrid, DashboardView
│       ├── courses/
│       │   ├── courseImage.ts  # shared jpg→AVIF srcSet (was duplicated in 2 files)
│       │   ├── CoursesView/{CoursesView, CourseCard, CoursesToolbar}
│       │   └── CoursePeekDrawer/{CoursePeekDrawer, CoursePeekBody, CourseSyllabus, CourseSidebar, SectionHeading, CourseStat}
│       ├── settings/
│       │   └── SettingsView/{SettingsView, StargazeCard, PalettePicker}
│       └── placeholder/        # PlaceholderView (future routes)
```

Maintainability rules enforced by this split:

- No `src/` file over ~240 lines (largest is `SeedlingStrip.tsx:240`).
- One reason to change per file — editors, cards, toolbars, syllabus, sidebar all isolated.
- No duplicated helpers — `courseImageAvifSrcSet` lives once in `courses/courseImage.ts`.
- Data tables split by family/subject (`paletteGroups/`, `courseGroups/`) with order-preserving index.
- Builder logic split by concern: ids vs validation vs storage, with `quizFactory` as compat re-export.
- Saved work lives in IndexedDB (`quizDb`): async, transactional, Blobs/strings without a quota ceiling. `localStorage` keeps only what the pre-paint theme script must read synchronously. Legacy localStorage drafts are migrated once, and only cleared after every one is written — a failed migration stays retryable.
- Export/import (`quizTransfer`) is the durability path: local storage is a working store, not a vault.

## Key decisions for reliability

- `usePalette` isolates `localStorage` + `document.documentElement.style` — try/catch so private-mode never crashes
- `StreakSection` receives `streakData` as prop, not generating inside — deterministic, testable
- `CoursesGrid`/`CoursesView` use `useMemo` for filter/sort to avoid recompute on unrelated state
- `AppShell` owns responsive layout; `DashboardView`/`CoursesView` own domain state only
- `vite.config.ts:16` alias `@` + `tsconfig.app.json` paths ensure refactor-safe imports

## Adding a feature (example: Assessments)

1. Create `src/modules/features/assessments/AssessmentsView/{AssessmentsView.tsx,index.ts}`
2. Export via `src/modules/features/assessments/index.ts`
3. Import in `App.tsx` and add branch in the `activeNav` switch — no other files touched
4. Reuse `core/types`, `hooks`, `ui/primitives` — no duplication

## Verification

```bash
npm run typecheck   # tsc -b --pretty — strict, must be green
npm run lint        # oxlint — zero warnings
npm run format:check # prettier — must pass
npm run test        # vitest run — 23 tests across core utils/constants/config
npm run build       # tsc -b + vite build — must be green
npm run dev         # visual check
```

CI (`.github/workflows/ci.yml`) runs all five gates on every PR.

## Production hardening (frontend, no backend)

- `src/main.tsx:1` — root `ErrorBoundary` + `window.onerror`/`unhandledrejection` → `logger`
- `src/modules/core/utils/logger.ts:1` — leveled logger respecting `VITE_LOG_LEVEL`, single sink for future Sentry
- `src/modules/core/utils/webVitals.ts:1` — LCP/CLS/INP via `PerformanceObserver`, no dep
- `src/App.tsx:1` — eager default dashboard + lazy secondary routes with `Suspense`, skip-link, focus to `#main-content` on nav
- `vite.config.ts:1` — `vendor`/`motion` manual chunks, no sourcemaps, security headers for dev/preview
- `index.html:1` — SEO/OG/Twitter meta, pre-paint theme restore, manifest, apple-touch icon (fonts are bundled via `src/styles/fonts.css`)
- `public/` — `manifest.webmanifest`, `robots.txt`, `sitemap.xml`
- `.env.example:1` + `src/modules/core/config/env.ts:1` — validated frontend env
- `vercel.json:1`, `netlify.toml:1` — security headers + immutable asset caching

## Before → After

- **Before:** 1 file, 1756 lines, mixed concerns, untestable, risky edits
- **After:** ~110 TS/TSX modules, typed boundaries, isolated errors, `App.tsx` ~120 lines + `ActiveView.tsx` route map (93% smaller), no file over ~240 lines
- Build: split chunks keep secondary views lazy-loaded while the default dashboard stays in the initial route chunk for faster LCP
