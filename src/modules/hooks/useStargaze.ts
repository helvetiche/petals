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

  // Apply only the tokens affected by this change. In particular, dragging the
  // depth slider while day mode is active must not rewrite the day palette.
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;

    const previous = previousTheme.current;
    const modeChanged = !previous || previous.stargaze !== stargaze;
    const paletteChanged = !previous || previous.paletteId !== paletteId;
    const depthChanged = !previous || previous.depth !== depth;
    const onlyDepthChanged =
      previous?.stargaze === stargaze &&
      previous.paletteId === paletteId &&
      depthChanged;
    const root = document.documentElement;
    let frame: number | null = null;

    root.classList.toggle("stargaze", stargaze);
    root.style.setProperty("color-scheme", stargaze ? "dark" : "light");

    if (stargaze) {
      if (modeChanged || paletteChanged || depthChanged) {
        const applyNightTokens = () => applyStargazeVars(paletteId, depth);
        if (onlyDepthChanged) {
          frame = window.requestAnimationFrame(applyNightTokens);
        } else {
          applyNightTokens();
        }
      }
    } else if (!previous || (modeChanged && previous.stargaze)) {
      // Night owns several semantic tokens. Restore the palette only when
      // leaving night mode (and once on mount), not for every depth change.
      clearStargazeVars();
      const palette = getPaletteById(paletteId);
      if (palette) applyPaletteVars(palette);
    }

    if (!previous || modeChanged) persistStargaze(stargaze);
    previousTheme.current = { stargaze, paletteId, depth };

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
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
