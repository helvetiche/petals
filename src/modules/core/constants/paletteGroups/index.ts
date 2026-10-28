import type { Palette } from "@/modules/core/types";
import { WARM_PALETTES } from "./warm";
import { COOL_PALETTES } from "./cool";
import { VIOLET_PALETTES } from "./violet";

const ALL: Palette[] = [...WARM_PALETTES, ...COOL_PALETTES, ...VIOLET_PALETTES];

// Preserve the original catalog order so the picker grid is unchanged.
const ORDER = [
  "blush-sage",
  "peach-moss",
  "sky-stone",
  "lavender-clay",
  "deep-violet",
  "plum-noir",
  "midnight-indigo",
  "obsidian-violet",
  "arctic-frost",
  "forest-moss",
  "sunset-coral",
  "ocean-teal",
  "berry-wine",
  "desert-sand",
  "lavender-dream",
  "charcoal-mint",
  "sunset-amber",
  "nordic-slate",
];

const byId = new Map(ALL.map((p) => [p.id, p]));

export const PALETTES: Palette[] = ORDER.flatMap((id) => {
  const palette = byId.get(id);
  return palette ? [palette] : [];
});

export const DEFAULT_PALETTE_ID = "blush-sage";

/**
 * Union of every CSS variable any palette owns. Used to purge stale
 * palette keys when switching (e.g. deep-violet defines --color-ink-*
 * overrides that blush-sage does not — without purging they would leak
 * into the next theme until the next full reload).
 */
export const PALETTE_VAR_KEYS: string[] = [
  ...new Set(PALETTES.flatMap((p) => Object.keys(p.vars))),
];

export function getPaletteById(id: string): Palette | undefined {
  return byId.get(id) as Palette | undefined;
}
