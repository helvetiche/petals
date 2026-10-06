"use client";
import { Suspense, lazy, useCallback, useEffect, useMemo } from "react";
import {
  LazyMotion,
  MotionConfig,
  domAnimation,
  useReducedMotion,
} from "motion/react";

// ── Modular imports — each domain owns its slice ──────────────────────
import { useActiveNav } from "@/modules/hooks/useActiveNav";
import { usePalette } from "@/modules/hooks/usePalette";
import { useStargaze } from "@/modules/hooks/useStargaze";
import { getFaviconColors, applyFavicon } from "@/modules/core/utils/favicon";
import { NAV_ITEMS, ACCOUNT_ITEMS } from "@/modules/core/data/navigation";
import { AppShell } from "@/modules/layout/AppShell/AppShell";
import { ErrorBoundary } from "@/modules/ui/primitives/ErrorBoundary";
import { ViewSkeleton } from "@/modules/ui/primitives/ViewSkeleton";
// The dashboard is the default route, so keep its critical view in the
// initial chunk. Secondary views remain lazy below.
import { DashboardView } from "@/modules/features/dashboard/DashboardView/DashboardView";
import { BuilderView } from "@/modules/features/builder/BuilderView/BuilderView";

const CoursesView = lazy(() =>
  import("@/modules/features/courses/CoursesView/CoursesView").then((m) => ({
    default: m.CoursesView,
  })),
);
const LibraryView = lazy(() =>
  import("@/modules/features/library/LibraryView/LibraryView").then((m) => ({
    default: m.LibraryView,
  })),
);
const ProfileView = lazy(() =>
  import("@/modules/features/profile/ProfileView/ProfileView").then((m) => ({
    default: m.ProfileView,
  })),
);
const SettingsView = lazy(() =>
  import("@/modules/features/settings/SettingsView/SettingsView").then((m) => ({
    default: m.SettingsView,
  })),
);
const PlaceholderView = lazy(() =>
  import("@/modules/features/placeholder/PlaceholderView/PlaceholderView").then(
    (m) => ({
      default: m.PlaceholderView,
    }),
  ),
);

/**
 * App — thin orchestrator (reliability pattern: "smart shell, dumb features").
 *
 * Responsibilities ONLY:
 *  - Holds top-level navigation + palette state
 *  - Delegates rendering to feature modules
 *  - Provides motion + error isolation boundaries
 *
 * No business logic, no constants, no UI primitives live here.
 * Each feature module is independently testable and replaceable.
 */
type ActiveViewProps = {
  activeNav: string;
  night: boolean;
  reduce: boolean | null;
  paletteId: string;
  setPaletteId: (id: string) => void;
  stargaze: boolean;
  toggleStargaze: () => void;
  nightDepth: number;
  setNightDepth: (d: number) => void;
  setActiveNav: (v: string) => void;
  onCreate: () => void;
};

function ActiveView({
  activeNav,
  night,
  reduce,
  paletteId,
  setPaletteId,
  stargaze,
  toggleStargaze,
  nightDepth,
  setNightDepth,
  setActiveNav,
  onCreate,
}: ActiveViewProps) {
  if (activeNav === "Settings") {
    return (
      <SettingsView
        paletteId={paletteId}
        setPaletteId={setPaletteId}
        isDark={night}
        stargaze={stargaze}
        onToggleStargaze={toggleStargaze}
        nightDepth={nightDepth}
        onDepthChange={setNightDepth}
      />
    );
  }
  if (activeNav === "Explore") {
    return (
      <CoursesView isDark={night} reduce={reduce} setActiveNav={setActiveNav} />
    );
  }
  if (activeNav === "My Shelf") {
    return <LibraryView reduce={reduce} />;
  }
  if (activeNav === "Profile") {
    return (
      <ProfileView isDark={night} reduce={reduce} setActiveNav={setActiveNav} />
    );
  }
  if (activeNav === "Garden" || activeNav === "Builder") {
    return <DashboardView isDark={night} reduce={reduce} onCreate={onCreate} />;
  }
  return <PlaceholderView activeNav={activeNav} setActiveNav={setActiveNav} />;
}

export default function App() {
  // Stable identity so hash/storage listeners don't resubscribe per render.
  // "Builder" is a hidden route (no sidebar entry): Create → Study Materials
  // navigates to #/builder so the builder is a real page with back-button
  // support, not just an overlay.
  const validLabels = useMemo(
    () => [
      ...NAV_ITEMS.map((n) => n.label),
      ...ACCOUNT_ITEMS.map((a) => a.label),
      "Builder",
    ],
    [],
  );
  // Hash-routed nav: URL hash is source of truth, localStorage is fallback.
  const [activeNav, setActiveNav] = useActiveNav(validLabels, "Garden");

  // Quiz Builder (Canva-style) is a real page: Create → "Create Study
  // Materials" navigates to #/builder, back returns to Garden.
  const openBuilder = useCallback(
    () => setActiveNav("Builder"),
    [setActiveNav],
  );
  const closeBuilder = useCallback(
    () => setActiveNav("Garden"),
    [setActiveNav],
  );

  // Move focus to content on route change for screen-reader users.
  // Skipped on the Builder page: it traps focus in its own full-screen
  // panel, so pulling focus back to #main-content would strand keyboard
  // users behind the overlay.
  useEffect(() => {
    if (activeNav === "Builder") return;
    document.getElementById("main-content")?.setAttribute("tabIndex", "-1");
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [activeNav]);

  const { paletteId, isDark, setPaletteId } = usePalette();
  // Declared after usePalette so its effect re-applies night tokens last.
  const {
    stargaze,
    toggle: toggleStargaze,
    depth: nightDepth,
    setDepth: setNightDepth,
  } = useStargaze(paletteId);
  const reduce = useReducedMotion();
  const night = isDark || stargaze;

  // Tab icon follows the theme: petal = primary / night glow.
  useEffect(() => {
    const effectiveDepth = stargaze ? nightDepth : undefined;
    const frame = window.requestAnimationFrame(() => {
      applyFavicon(getFaviconColors(paletteId, stargaze, effectiveDepth));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [paletteId, stargaze, nightDepth]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <AppShell
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          isDark={night}
          stargaze={stargaze}
          onCreateGarden={openBuilder}
        >
          <ErrorBoundary label={activeNav} key={activeNav}>
            <Suspense fallback={<ViewSkeleton view={activeNav} />}>
              <ActiveView
                activeNav={activeNav}
                night={night}
                reduce={reduce}
                paletteId={paletteId}
                setPaletteId={setPaletteId}
                stargaze={stargaze}
                toggleStargaze={toggleStargaze}
                nightDepth={nightDepth}
                setNightDepth={setNightDepth}
                setActiveNav={setActiveNav}
                onCreate={openBuilder}
              />
            </Suspense>
          </ErrorBoundary>
        </AppShell>
        <BuilderView
          open={activeNav === "Builder"}
          stargaze={stargaze}
          onClose={closeBuilder}
        />
      </LazyMotion>
    </MotionConfig>
  );
}
