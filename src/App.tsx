"use client";
import { useState } from "react";
import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";

// ── Modular imports — each domain owns its slice ──────────────────────
import { usePalette } from "@/modules/hooks/usePalette";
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
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { paletteId, isDark, setPaletteId } = usePalette();
  const reduce = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <AppShell activeNav={activeNav} setActiveNav={setActiveNav} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
        <ErrorBoundary label={activeNav} key={activeNav}>
          {activeNav === "Settings" ? (
            <SettingsView paletteId={paletteId} setPaletteId={setPaletteId} isDark={isDark} />
          ) : activeNav === "Courses" ? (
            <CoursesView isDark={isDark} reduce={reduce} setActiveNav={setActiveNav} />
          ) : activeNav === "Dashboard" ? (
            <DashboardView isDark={isDark} reduce={reduce} />
          ) : (
            <PlaceholderView activeNav={activeNav} setActiveNav={setActiveNav} />
          )}
        </ErrorBoundary>
      </AppShell>
    </LazyMotion>
  );
}
