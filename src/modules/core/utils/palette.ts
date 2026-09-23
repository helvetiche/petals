import type { Palette } from "@/modules/core/types";

const STORAGE_KEY = "petals-palette";

/**
 * Palette utilities — pure, testable, single responsibility.
 * Keeps DOM side-effects isolated for reliability.
 */
export function getStoredPaletteId(
  fallback: string,
  validIds: string[],
): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && validIds.includes(saved)) return saved;
  } catch {
    // storage unavailable (SSR/private mode) — fall through
  }
  return fallback;
}

export function persistPaletteId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore write failures
  }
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
