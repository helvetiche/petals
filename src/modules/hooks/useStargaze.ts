import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  STARGAZE_DEFAULT_DEPTH,
  applyStargazeVars,
  clearStargazeVars,
  persistDepth,
  persistStargaze,
  readStoredDepth,
  readStoredStargaze,
} from "@/modules/core/constants/stargaze";
import { getPaletteById } from "@/modules/core/constants/palettes";
import { applyPaletteVars } from "@/modules/core/utils/palette";

/**
 * Establishes the full DOM theme state for the given inputs. Unconditional
 * and idempotent: every run leaves the DOM exactly matching the inputs, so
 * it is safe on every effect pass — including React StrictMode mount
 * replays, where a previous change-detection skip left a half-night hybrid
 * (night text on day surfaces, pale borders on dark cards) on fresh loads.
 */
export function applyThemeState(
  stargaze: boolean,
  paletteId: string,
  depth: number,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("stargaze", stargaze);
  root.style.setProperty("color-scheme", stargaze ? "dark" : "light");

  if (stargaze) {
    applyStargazeVars(paletteId, depth);
  } else {
    // Night tokens must go before the palette re-asserts the shared ones.
    clearStargazeVars();
    const palette = getPaletteById(paletteId);
    if (palette) applyPaletteVars(palette);
  }
}

/**
 * useStargaze — owns the Stargaze (starry-night) toggle + night depth.
 *
 * shadcn-style: a single `.stargaze` class on <html> + CSS-variable token
 * overrides. Palette stays the source of truth for hue — the night shade is
 * re-applied whenever the palette or depth changes so the sky always follows
 * the theme. Depth persists per device.
 */
export function useStargaze(paletteId: string) {
  const [stargaze, setStargaze] = useState<boolean>(() =>
    typeof window === "undefined" ? false : readStoredStargaze(),
  );
  const [depth, setDepthState] = useState<number>(() =>
    typeof window === "undefined" ? STARGAZE_DEFAULT_DEPTH : readStoredDepth(),
  );

  const toggle = useCallback(() => setStargaze((v) => !v), []);
  const setDepth = useCallback((d: number) => {
    setDepthState(Math.min(100, Math.max(0, Math.round(d))));
  }, []);

  const previousTheme = useRef<{
    stargaze: boolean;
    paletteId: string;
    depth: number;
  } | null>(null);

  // Unconditional + idempotent: every run fully establishes the DOM state
  // for the current inputs. The previous change-detection skip broke under
  // React StrictMode's mount replay (dev): the palette effect re-applied
  // day tokens between the two passes while this effect saw "no change"
  // and skipped, leaving a half-night hybrid (night text on day surfaces,
  // light borders on dark cards) on every fresh load until the theme was
  // touched again. Rewriting the full token set each run is sub-millisecond
  // and keeps fresh-load state identical to re-applied state by construction.
  useLayoutEffect(() => {
    applyThemeState(stargaze, paletteId, depth);

    const previous = previousTheme.current;
    if (!previous || previous.stargaze !== stargaze) {
      persistStargaze(stargaze);
    }
    previousTheme.current = { stargaze, paletteId, depth };
  }, [stargaze, depth, paletteId]);

  // Persist after a short idle period so slider interaction does not perform
  // synchronous storage work for every input event.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const timeout = window.setTimeout(() => persistDepth(depth), 150);
    return () => window.clearTimeout(timeout);
  }, [depth]);

  return { stargaze, setStargaze, toggle, depth, setDepth };
}
