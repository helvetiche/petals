import { useLayoutEffect, useState } from "react";
import {
  PALETTES,
  DEFAULT_PALETTE_ID,
  getPaletteById,
} from "@/modules/core/constants/palettes";
import {
  applyPaletteVars,
  persistPaletteId,
  getStoredPaletteId,
} from "@/modules/core/utils/palette";
import type { Palette } from "@/modules/core/types";

const VALID_IDS = PALETTES.map((p) => p.id);

/**
 * Manages palette selection, persistence, and DOM application.
 * Isolated hook for reliability — single responsibility: theme state.
 */
export function usePalette() {
  const validIds = VALID_IDS;

  const [paletteId, setPaletteId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_PALETTE_ID;
    return getStoredPaletteId(
      DEFAULT_PALETTE_ID,
      validIds as unknown as string[],
    );
  });

  const palette: Palette | undefined = getPaletteById(paletteId);

  const isDark = Boolean((palette as unknown as { dark?: boolean })?.dark);

  const setPalette = (id: string) => {
    if (!validIds.includes(id)) return;
    setPaletteId(id);
  };

  const reset = () => setPaletteId(DEFAULT_PALETTE_ID);

  // Layout effect: apply vars before paint so palette swaps never flash.
  useLayoutEffect(() => {
    if (!palette) return;
    applyPaletteVars(palette);
    persistPaletteId(paletteId);
  }, [palette, paletteId]);

  return {
    paletteId,
    palette,
    palettes: PALETTES,
    isDark,
    setPaletteId: setPalette,
    reset,
  };
}
