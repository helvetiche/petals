# Architecture — Super Modular

Refactored from a 1,756-line monolithic `App.tsx` into a **strictly layered, domain-isolated** system.

## Why this helps reliability & maintainability

- **Single responsibility per file** — each module < 250 lines, one reason to change
- **Zero circular deps** — `core → hooks → ui → layout → features → App`, App never imports internals
- **Error isolation** — `ErrorBoundary` per feature prevents cascade failures
- **Pure core** — data/constants/utils have no side-effects, 100% testable
- **Typed contracts** — `Palette`, `Course`, `StreakCell` enforced across boundaries
- **Path alias `@/*`** — enforced via `vite.config.ts:14` + `tsconfig.app.json:9-12`, no relative spaghetti

## Layers

```
src/
├── lib/utils.ts                # cn() — one shared utility
├── App.tsx                     # 48-line orchestrator (was 1756)
│   └── composes: hooks + layout + features + ErrorBoundary
├── modules/
│   ├── core/                   # PURE, no React
│   │   ├── types/              # Course, Palette, NavItem, StreakCell
│   │   ├── constants/palettes  # 18 palettes, DEFAULT_PALETTE_ID, getPaletteById
│   │   ├── data/               # COURSES, NAV_ITEMS, PAGE_HEADERS, STREAK_YEAR_DATA (deterministic)
│   │   └── utils/              # cn re-export, palette DOM helpers (storage-safe)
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
│       ├── navigation/         # DesktopSidebar, MobileDrawer
│       ├── dashboard/          # SearchBar, ContinueCard, StreakSection, AnalyticsCard, CoursesGrid, DashboardView
│       ├── courses/            # CoursesView (filter + featured + catalog)
│       ├── settings/           # SettingsView (palette picker + live preview)
│       └── placeholder/        # PlaceholderView (future routes)
```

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
npm run build   # tsc -b + vite build — must be green
npm run lint    # oxlint — zero warnings
npm run dev     # visual parity check vs original
```

## Before → After

- **Before:** 1 file, 1756 lines, mixed concerns, untestable, risky edits
- **After:** ~45 modules, avg 60 lines, typed boundaries, isolated errors, `App.tsx` 48 lines (97% smaller)
- Build: `✓ 5007 modules transformed`, `dist/assets/index-*.js 421 kB`
