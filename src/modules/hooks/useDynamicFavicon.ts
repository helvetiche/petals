import { useEffect } from "react";
import { getFaviconColors, applyFavicon } from "@/modules/core/utils/favicon";

/**
 * useDynamicFavicon — keeps the tab icon + theme-color in sync with theme.
 *
 * Flower: petals = palette primary (light) / night glow (Stargaze),
 * center = blush-300 / lifted glow. Tile = page bg / night sky.
 * Runs on palette + night changes.
 */
export function useDynamicFavicon(
  paletteId: string,
  stargaze = false,
  depth?: number,
): void {
  const effectiveDepth = stargaze ? depth : undefined;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      applyFavicon(getFaviconColors(paletteId, stargaze, effectiveDepth));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [paletteId, stargaze, effectiveDepth]);
}
