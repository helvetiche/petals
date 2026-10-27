import { getPaletteById } from "@/modules/core/constants/palettes";
import {
  applyStargazeVars,
  clearStargazeVars,
} from "@/modules/core/constants/stargaze";
import { applyPaletteVars } from "@/modules/core/utils/palette";

/**
 * Establishes the full DOM theme (day palette, or Stargaze night on top of it)
 * for the given inputs. Unconditional and idempotent: every run leaves the DOM
 * exactly matching the inputs, so it is safe on every effect pass and before
 * the first React render.
 *
 * The palette is always applied as the base layer — including at night, where
 * it supplies the accent ramp (--color-sage-700 etc.) that the night tokens
 * deliberately leave alone. Without it a boot-time night theme keeps the
 * stylesheet's default green accents instead of the chosen palette's.
 */
export function applyThemeState(
  stargaze: boolean,
  paletteId: string,
  depth: number,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("stargaze", stargaze);
  root.style.setProperty("color-scheme", stargaze ? "dark" : "light");

  // Night tokens must go before the palette re-asserts the shared ones.
  if (!stargaze) clearStargazeVars();

  const palette = getPaletteById(paletteId);
  if (palette) applyPaletteVars(palette);

  if (stargaze) applyStargazeVars(paletteId, depth);
}
