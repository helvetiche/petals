import { useEffect, useState, useCallback, useMemo } from "react";
import { PALETTES, DEFAULT_PALETTE_ID, getPaletteById } from "@/modules/core/constants/palettes";
import { applyPaletteVars, persistPaletteId, getStoredPaletteId } from "@/modules/core/utils/palette";
import type { Palette } from "@/modules/core/types";

/**
 * Manages palette selection, persistence, and DOM application.
 * Isolated hook for reliability — single responsibility: theme state.
 */
export function usePalette() {
  const validIds = useMemo(() => PALETTES.map((p) => p.id), []);

  const [paletteId, setPaletteId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_PALETTE_ID;
    return getStoredPaletteId(DEFAULT_PALETTE_ID, validIds as unknown as string[]);
  });

  const palette: Palette | undefined = useMemo(() => getPaletteById(paletteId), [paletteId]);

  const isDark = useMemo(() => Boolean((palette as unknown as { dark?: boolean })?.dark), [palette]);

  const setPalette = useCallback(
    (id: string) => {
      if (!validIds.includes(id)) return;
      setPaletteId(id);
    },
    [validIds]
  );

  const reset = useCallback(() => setPaletteId(DEFAULT_PALETTE_ID), []);

  useEffect(() => {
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
