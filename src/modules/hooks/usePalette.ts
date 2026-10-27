import { useLayoutEffect, useState } from "react";
import {
  PALETTES,
  DEFAULT_PALETTE_ID,
  getPaletteById,
} from "@/modules/core/constants/palettes";
import {
  applyPaletteVars,
  PALETTE_STORAGE_KEY,
  readStoredPaletteId,
} from "@/modules/core/utils/palette";
import { persist } from "@/modules/core/utils/storage";
import type { Palette } from "@/modules/core/types";

const VALID_IDS = PALETTES.map((p) => p.id);

/**
 * Manages palette selection, persistence, and DOM application.
 * Isolated hook for reliability — single responsibility: theme state.
 */
export function usePalette() {
  const [paletteId, setPaletteId] = useState<string>(() =>
    typeof window === "undefined" ? DEFAULT_PALETTE_ID : readStoredPaletteId(),
  );

  const palette: Palette | undefined = getPaletteById(paletteId);

  const isDark = Boolean((palette as unknown as { dark?: boolean })?.dark);

  const setPalette = (id: string) => {
    if (!VALID_IDS.includes(id)) return;
    setPaletteId(id);
  };

  // Layout effect: apply vars before paint so palette swaps never flash.
  useLayoutEffect(() => {
    if (!palette) return;
    applyPaletteVars(palette);
    persist(PALETTE_STORAGE_KEY, paletteId);
  }, [palette, paletteId]);

  return {
    paletteId,
    palette,
    palettes: PALETTES,
    isDark,
    setPaletteId: setPalette,
  };
}
