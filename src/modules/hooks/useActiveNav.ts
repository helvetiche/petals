import { useCallback, useEffect, useRef, useState } from "react";
import {
  NAV_STORAGE_KEY,
  getStoredNav,
  hashForNav,
  parseHashToNav,
  persistNav,
} from "@/modules/core/utils/navigation";

function readHash(validLabels: string[]): string | null {
  if (typeof window === "undefined") return null;
  return parseHashToNav(window.location.hash, validLabels);
}

/**
 * useActiveNav — hash-routed nav state with localStorage fallback.
 *
 * Source of truth priority: URL hash > localStorage > fallback.
 * - Shareable/bookmarkable (`#/courses`), back/forward works via hashchange
 * - Reload restores even with empty hash via localStorage
 * - Cross-tab sync via storage event
 * - Invalid hashes revert to the current page (never blank)
 */
export function useActiveNav(
  validLabels: string[],
  fallback = "Garden",
): [string, (v: string) => void] {
  const [activeNav, setActiveNavState] = useState<string>(() => {
    if (typeof window === "undefined") return fallback;
    return readHash(validLabels) ?? getStoredNav(fallback, validLabels);
  });
  const activeNavRef = useRef(activeNav);

  // Keep event handlers able to compare against the latest committed route
  // without putting side effects inside React state updater functions.
  useEffect(() => {
    activeNavRef.current = activeNav;
  }, [activeNav]);

  const setActiveNav = useCallback(
    (label: string) => {
      if (!validLabels.includes(label)) return;
      if (activeNavRef.current === label) return;

      activeNavRef.current = label;
      persistNav(label);
      if (typeof window !== "undefined") {
        const target = hashForNav(label);
        if (window.location.hash !== target) window.location.hash = target;
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
      setActiveNavState(label);
    },
    [validLabels],
  );

  // On mount: make URL shareable when it arrived empty but storage had a page.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.hash && activeNav !== fallback) {
      window.history.replaceState(null, "", hashForNav(activeNav));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Back/forward + manual hash edits.
  useEffect(() => {
    const onHashChange = () => {
      const parsed = readHash(validLabels);
      if (!parsed) {
        // Revert invalid hash to current page instead of blanking.
        const target = hashForNav(activeNav);
        if (window.location.hash !== target) {
          window.history.replaceState(null, "", target);
        }
        return;
      }
      if (activeNavRef.current === parsed) return;
      activeNavRef.current = parsed;
      persistNav(parsed);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setActiveNavState(parsed);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [activeNav, validLabels]);

  // Cross-tab: another tab changed the page.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== NAV_STORAGE_KEY || !e.newValue) return;
      if (!validLabels.includes(e.newValue)) return;
      const next = e.newValue;
      if (activeNavRef.current === next) return;
      activeNavRef.current = next;
      const target = hashForNav(next);
      if (window.location.hash !== target) window.location.hash = target;
      setActiveNavState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [validLabels]);

  // Keep tab title in sync — cheap orientation cue. The builder owns its own
  // title while open (it leads with the material's name), so skip it here.
  useEffect(() => {
    if (activeNav === "Builder") return;
    if (typeof document !== "undefined") {
      document.title =
        activeNav === "Garden"
          ? "Garden — garden of knowledge"
          : `${activeNav} · Garden`;
    }
  }, [activeNav]);

  return [activeNav, setActiveNav];
}
