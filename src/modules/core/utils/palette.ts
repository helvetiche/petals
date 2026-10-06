import type { Palette } from "@/modules/core/types";

/**
 * Palette utilities — pure, testable, single responsibility.
 * Keeps DOM side-effects isolated for reliability.
 */
export function applyPaletteVars(palette: Palette): void {
  Object.entries(palette.vars).forEach(([k, v]) => {
    document.documentElement.style.setProperty(k, v);
  });
}
