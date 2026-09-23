import { useEffect } from "react";
import {
  getFaviconColors,
  applyFavicon,
} from "@/modules/core/utils/favicon";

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
  useEffect(() => {
    applyFavicon(getFaviconColors(paletteId, stargaze, depth));
  }, [paletteId, stargaze, depth]);
}
