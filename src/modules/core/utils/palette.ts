import type { Palette } from "@/modules/core/types";
import { getStored, persist } from "@/modules/core/utils/storage";

const STORAGE_KEY = "petals-palette";

/**
 * Palette utilities — pure, testable, single responsibility.
 * Keeps DOM side-effects isolated for reliability.
 */
export function getStoredPaletteId(
  fallback: string,
  validIds: string[],
): string {
  const saved = getStored(STORAGE_KEY, fallback);
  if (validIds.includes(saved)) return saved;
  return fallback;
}

export function persistPaletteId(id: string): void {
  persist(STORAGE_KEY, id);
}

export function applyPaletteVars(palette: Palette): void {
  Object.entries(palette.vars).forEach(([k, v]) => {
    document.documentElement.style.setProperty(k, v);
  });
  // canonical background alias
  if (palette.vars["--background"]) {
    document.documentElement.style.setProperty(
      "--background",
      palette.vars["--background"],
    );
  }
}
