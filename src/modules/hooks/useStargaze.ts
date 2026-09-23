import { useCallback, useLayoutEffect, useState } from "react";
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

  // Layout effect: re-apply night tokens before paint so the pre-paint
  // inline script in index.html is never visibly clobbered on mount.
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    const palette = getPaletteById(paletteId);
    document.documentElement.classList.toggle("stargaze", stargaze);
    document.documentElement.style.setProperty(
      "color-scheme",
      stargaze ? "dark" : "light",
    );
    if (stargaze) {
      // Light tokens first (reset), then night overrides win.
      if (palette) applyPaletteVars(palette);
      applyStargazeVars(paletteId, depth);
    } else {
      // Remove night-only tokens first — re-applying the palette alone
      // would leave leaked values (e.g. light --foreground) behind.
      clearStargazeVars();
      if (palette) applyPaletteVars(palette);
    }
    persistStargaze(stargaze);
    persistDepth(depth);
  }, [stargaze, depth, paletteId]);

  return { stargaze, setStargaze, toggle, depth, setDepth };
}
