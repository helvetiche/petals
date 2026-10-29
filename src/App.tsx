import { Suspense, useEffect, useRef, useState } from "react";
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
import { MascotLoader } from "@/modules/ui/primitives/MascotLoader/MascotLoader";
import { ToastProvider } from "@/modules/ui/primitives/Toast/Toast";
import { ActiveView, BuilderView, preloadBuilder } from "@/ActiveView";

// Hidden route: "Builder" is a page, not a sidebar entry.
const VALID_LABELS = [
  ...NAV_ITEMS.map((n) => n.label),
  ...ACCOUNT_ITEMS.map((a) => a.label),
  "Builder",
];

/** Shared copy so the App overlay and the lazy fallback read as one screen. */
const CREATE_LOADER = {
  label: "Planting your workspace…",
  detail: "A fresh page, a few seeds, and off we grow.",
} as const;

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
  // Hash-routed nav: URL hash is source of truth, localStorage is fallback.
  // "Builder" is a hidden route (no sidebar entry): Create → Study Materials
  // navigates to #/builder so the builder is a real page with back-button
  // support, not just an overlay.
  const [activeNav, setActiveNav] = useActiveNav(VALID_LABELS, "Garden");
  // Load the builder chunk only when it is actually needed; keep it mounted
  // after the first open so its close animation can finish.
  const [builderMounted, setBuilderMounted] = useState(false);
  const [creating, setCreating] = useState(false);
  const shouldMountBuilder = builderMounted || activeNav === "Builder";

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
  const createTransition = useRef(false);

  /**
   * Create transition — loader first, builder second.
   *
   * 1. Show the loader on the page the learner is leaving.
   * 2. Prefetch the builder chunk while the mascot animation plays.
   * 3. After the hold, mount the builder under the still-opaque loader.
   * 4. Let the builder settle, then fade the loader away.
   */
  const openBuilder = () => {
    if (createTransition.current) return;
    createTransition.current = true;
    setCreating(true);

    const startedAt = Date.now();
    const minHold = reduce ? 320 : 620;
    const settle = reduce ? 0 : 260;

    void preloadBuilder()
      .catch(() => undefined)
      .then(() => {
        const wait = Math.max(0, minHold - (Date.now() - startedAt));
        window.setTimeout(() => {
          setBuilderMounted(true);
          setActiveNav("Builder");
          window.setTimeout(() => {
            setCreating(false);
            createTransition.current = false;
          }, settle);
        }, wait);
      });
  };

  const closeBuilder = () => {
    setCreating(false);
    createTransition.current = false;
    setActiveNav("Garden");
  };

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
          {shouldMountBuilder ? (
            <Suspense fallback={<MascotLoader {...CREATE_LOADER} />}>
              <BuilderView
                open={activeNav === "Builder"}
                stargaze={stargaze}
                onClose={closeBuilder}
              />
            </Suspense>
          ) : null}
          <MascotLoader open={creating} {...CREATE_LOADER} />
        </ToastProvider>
      </LazyMotion>
    </MotionConfig>
  );
}
