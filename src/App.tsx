"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";

// ── Modular imports — each domain owns its slice ──────────────────────
import { useActiveNav } from "@/modules/hooks/useActiveNav";
import { usePalette } from "@/modules/hooks/usePalette";
import { useStargaze } from "@/modules/hooks/useStargaze";
import { useDynamicFavicon } from "@/modules/hooks/useDynamicFavicon";
import { NAV_ITEMS } from "@/modules/core/data/navigation";
import { AppShell } from "@/modules/layout/AppShell";
import { DashboardView } from "@/modules/features/dashboard/DashboardView";
import { CoursesView } from "@/modules/features/courses/CoursesView";
import { SettingsView } from "@/modules/features/settings/SettingsView";
import { PlaceholderView } from "@/modules/features/placeholder/PlaceholderView";
import { ErrorBoundary } from "@/modules/ui/primitives/ErrorBoundary";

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
  const validLabels = useMemo(
    () => [...NAV_ITEMS.map((n) => n.label), "Settings"],
    [],
  );
  // Hash-routed nav: URL hash is source of truth, localStorage is fallback.
  const [activeNav, setActiveNavState] = useActiveNav(validLabels, "Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Click navigation also dismisses the mobile drawer.
  const setActiveNav = useCallback(
    (v: string) => {
      setMobileOpen(false);
      setActiveNavState(v);
    },
    [setActiveNavState],
  );

  // Back/forward (hashchange) should never leave the drawer stranded open.
  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);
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
  useDynamicFavicon(paletteId, stargaze, nightDepth);

  return (
    <LazyMotion features={domAnimation}>
      <AppShell
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        isDark={night}
        stargaze={stargaze}
      >
        <ErrorBoundary label={activeNav} key={activeNav}>
          {activeNav === "Settings" ? (
            <SettingsView
              paletteId={paletteId}
              setPaletteId={setPaletteId}
              isDark={night}
              stargaze={stargaze}
              onToggleStargaze={toggleStargaze}
              nightDepth={nightDepth}
              onDepthChange={setNightDepth}
            />
          ) : activeNav === "Courses" ? (
            <CoursesView
              isDark={night}
              reduce={reduce}
              setActiveNav={setActiveNav}
            />
          ) : activeNav === "Dashboard" ? (
            <DashboardView isDark={night} reduce={reduce} />
          ) : (
            <PlaceholderView
              activeNav={activeNav}
              setActiveNav={setActiveNav}
            />
          )}
        </ErrorBoundary>
      </AppShell>
    </LazyMotion>
  );
}
