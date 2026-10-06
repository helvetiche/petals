import { useLayoutEffect, useState } from "react";
import {
  PALETTES,
  DEFAULT_PALETTE_ID,
  getPaletteById,
} from "@/modules/core/constants/palettes";
import { applyPaletteVars } from "@/modules/core/utils/palette";
import { getStored, persist } from "@/modules/core/utils/storage";
import type { Palette } from "@/modules/core/types";

const STORAGE_KEY = "petals-palette";
const VALID_IDS = PALETTES.map((p) => p.id);

/**
 * Manages palette selection, persistence, and DOM application.
 * Isolated hook for reliability — single responsibility: theme state.
 */
export function usePalette() {
  const [paletteId, setPaletteId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_PALETTE_ID;
    const saved = getStored(STORAGE_KEY, DEFAULT_PALETTE_ID);
    if (VALID_IDS.includes(saved)) return saved;
    return DEFAULT_PALETTE_ID;
  });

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
    persist(STORAGE_KEY, paletteId);
  }, [palette, paletteId]);

  return {
    paletteId,
    palette,
    palettes: PALETTES,
    isDark,
    setPaletteId: setPalette,
  };
}
