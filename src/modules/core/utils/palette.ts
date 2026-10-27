import type { Palette } from "@/modules/core/types";
import {
  DEFAULT_PALETTE_ID,
  PALETTE_VAR_KEYS,
  getPaletteById,
} from "@/modules/core/constants/palettes";
import { getStored } from "@/modules/core/utils/storage";

export const PALETTE_STORAGE_KEY = "petals-palette";

/**
 * The stored palette id, validated against the catalogue. Shared by the
 * palette hook and the pre-render boot path in main.tsx so both read the
 * same key with the same fallback.
 */
export function readStoredPaletteId(): string {
  const saved = getStored(PALETTE_STORAGE_KEY, DEFAULT_PALETTE_ID);
  return getPaletteById(saved) ? saved : DEFAULT_PALETTE_ID;
}

/**
 * Palette utilities — pure, testable, single responsibility.
 * Keeps DOM side-effects isolated for reliability.
 */
export function applyPaletteVars(palette: Palette): void {
  const root = document.documentElement.style;
  // Purge keys owned by other palettes so switching themes never leaks
  // stale values (fresh load and re-applied theme end in identical state).
  for (const k of PALETTE_VAR_KEYS) {
    if (!(k in palette.vars)) root.removeProperty(k);
  }
  Object.entries(palette.vars).forEach(([k, v]) => {
    root.setProperty(k, v);
  });
  // Hand the <html> backdrop back to the stylesheet rule
  // (`html { background: var(--background) }`). The index.html pre-paint
  // sets an inline `background` so the very first paint already has the
  // stored theme; keeping it would shadow every later --background update
  // (palette switches would never repaint the page backdrop). Remove the
  // longhands too: some engines expand the shorthand on set but only drop
  // the shorthand name on remove.
  root.removeProperty("background");
  root.removeProperty("background-color");
  root.removeProperty("background-image");
}
