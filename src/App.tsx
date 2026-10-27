import { Suspense, useCallback, useEffect, useMemo } from "react";
import {
  LazyMotion,
  MotionConfig,
  domMax,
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
import { ToastProvider } from "@/modules/ui/primitives/Toast/Toast";
import { ActiveView, BuilderView } from "@/ActiveView";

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
      <LazyMotion features={domMax}>
        <ToastProvider>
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
                />
              </Suspense>
            </ErrorBoundary>
          </AppShell>
          <BuilderView
            open={activeNav === "Builder"}
            stargaze={stargaze}
            onClose={closeBuilder}
          />
        </ToastProvider>
      </LazyMotion>
    </MotionConfig>
  );
}
