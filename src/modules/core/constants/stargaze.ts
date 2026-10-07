/**
 * Stargaze — starry-night mode (our "dark mode").
 *
 * shadcn-style approach: a single `.stargaze` class on <html> + CSS-variable
 * token overrides, no component library install. The night's shade of black
 * is NOT universal — every palette maps to its own tinted sky so the night
 * follows the user's selected theme.
 */

import { getStored, persist } from "@/modules/core/utils/storage";
import { mixHex } from "@/modules/core/utils/favicon";
import {
  STARGAZE_SKIES,
  type StargazeSky,
} from "@/modules/core/constants/stargazeSkies";

export type { StargazeSky };
export { STARGAZE_SKIES };

export const STARGAZE_STORAGE_KEY = "petals-stargaze";

export function getStargazeSky(paletteId: string): StargazeSky {
  return STARGAZE_SKIES[paletteId] ?? STARGAZE_SKIES["blush-sage"];
}

export const STARGAZE_DEPTH_KEY = "petals-stargaze-depth";
export const STARGAZE_DEFAULT_DEPTH = 70;

export interface StargazeColors extends StargazeSky {
  /** 0.45 (dusk, faint stars) → 1 (abyss, full stars). */
  starDim: number;
}

/**
 * Night colors for a palette at a given depth (0 = dusk, 100 = abyss).
 * Depth 70 reproduces the base STARGAZE_SKIES values exactly.
 */
export function getStargazeColors(
  paletteId: string,
  depth: number = STARGAZE_DEFAULT_DEPTH,
): StargazeColors {
  const base = getStargazeSky(paletteId);
  const d = Math.min(100, Math.max(0, depth));
  const duskSky = mixHex(base.glow, base.sky, 0.74);
  const ABYSS = "#050507";

  let sky = base.sky;
  let deep = base.deep;
  let card = base.card;
  if (d <= STARGAZE_DEFAULT_DEPTH) {
    const k = (STARGAZE_DEFAULT_DEPTH - d) / STARGAZE_DEFAULT_DEPTH;
    sky = mixHex(base.sky, duskSky, k);
    deep = mixHex(base.deep, duskSky, k * 0.7);
    card = mixHex(base.card, duskSky, k * 0.6);
  } else {
    const k = (d - STARGAZE_DEFAULT_DEPTH) / (100 - STARGAZE_DEFAULT_DEPTH);
    sky = mixHex(base.sky, ABYSS, k * 0.42);
    deep = mixHex(base.deep, ABYSS, k * 0.5);
    card = mixHex(base.card, ABYSS, k * 0.35);
  }

  return {
    ...base,
    sky,
    deep,
    card,
    starDim: 0.45 + 0.55 * (d / 100),
  };
}

export function depthLabel(depth: number): string {
  if (depth < 35) return "Dusk";
  if (depth < 60) return "Twilight";
  if (depth < 85) return "Midnight";
  return "Abyss";
}

export function readStoredDepth(): number {
  const raw = getStored(STARGAZE_DEPTH_KEY, "");
  const n = raw === "" ? NaN : Number(raw);
  if (Number.isFinite(n)) return Math.min(100, Math.max(0, Math.round(n)));
  return STARGAZE_DEFAULT_DEPTH;
}

export function persistDepth(depth: number): void {
  persist(STARGAZE_DEPTH_KEY, String(depth));
}

const INK_NIGHT: Record<string, string> = {
  "--color-ink-900": "#F3EFE7",
  "--color-ink-700": "rgba(243,239,231,0.86)",
  "--color-ink-500": "rgba(243,239,231,0.62)",
  "--color-ink-300": "rgba(243,239,231,0.42)",
  "--color-ink-100": "rgba(255,255,255,0.09)",
};

/**
 * Applies the night token overrides for a palette as inline styles.
 * MUST run after applyPaletteVars so night values win (inline vs inline
 * = last write wins). Toggling off = re-run applyPaletteVars alone.
 */
export function applyStargazeVars(
  paletteId: string,
  depth: number = STARGAZE_DEFAULT_DEPTH,
): void {
  if (typeof document === "undefined") return;
  const sky = getStargazeColors(paletteId, depth);
  const root = document.documentElement.style;

  // shadcn-style semantic tokens
  root.setProperty("--stargaze-sky", sky.sky);
  root.setProperty("--stargaze-deep", sky.deep);
  root.setProperty("--stargaze-card", sky.card);
  root.setProperty("--stargaze-border", sky.border);
  root.setProperty("--stargaze-glow", sky.glow);
  root.setProperty("--stargaze-glow-soft", sky.glowSoft);
  root.setProperty("--stargaze-star-dim", String(sky.starDim));
  root.setProperty("--background", sky.sky);
  root.setProperty("--foreground", "#F3EFE7");
  root.setProperty("--card", sky.card);
  root.setProperty("--card-foreground", "#F3EFE7");
  root.setProperty("--muted", sky.card);
  root.setProperty("--muted-foreground", "rgba(243,239,231,0.62)");
  root.setProperty("--border", sky.border);
  root.setProperty("--border-soft", sky.border);
  root.setProperty("--accent", sky.card);

  // Ink scale → starlight (so text-ink-* utilities flip to light)
  for (const [k, v] of Object.entries(INK_NIGHT)) root.setProperty(k, v);

  // Canvas tints → glow-washed dark chips (so bg-blush-*/bg-sage-* stay on-theme)
  root.setProperty(
    "--color-blush-50",
    `color-mix(in srgb, ${sky.glow} 13%, ${sky.card})`,
  );
  root.setProperty(
    "--color-blush-100",
    `color-mix(in srgb, ${sky.glow} 18%, ${sky.card})`,
  );
  root.setProperty("--color-blush-200", sky.border);
  root.setProperty(
    "--color-blush-300",
    `color-mix(in srgb, ${sky.glow} 48%, ${sky.card})`,
  );
  root.setProperty("--color-blush-400", sky.glow);
  root.setProperty("--color-blush-500", sky.glow);
  root.setProperty(
    "--color-sage-50",
    `color-mix(in srgb, ${sky.glow} 12%, ${sky.card})`,
  );
  root.setProperty(
    "--color-sage-100",
    `color-mix(in srgb, ${sky.glow} 17%, ${sky.card})`,
  );
  root.setProperty("--color-sage-200", sky.border);
  root.setProperty(
    "--color-sage-300",
    `color-mix(in srgb, ${sky.glow} 52%, ${sky.card})`,
  );
  root.setProperty("--color-sage-400", sky.glow);

  // Same pre-paint handoff as applyPaletteVars: the index.html pre-paint
  // sets an inline `background` for the first paint; remove it (plus the
  // longhands some engines expand it into) so the live --background token
  // (e.g. depth-slider changes) always takes effect.
  root.removeProperty("background");
  root.removeProperty("background-color");
  root.removeProperty("background-image");
}

/**
 * Every inline token applyStargazeVars writes. These must be removed (not
 * overwritten) when leaving night mode — otherwise night values leak into
 * light mode and break it. Shared day tokens (--background, --border,
 * --color-blush-*, --color-sage-*) are re-applied right after via
 * applyPaletteVars, so removing them here first guarantees a fresh-load
 * state identical to a just-switched state (no stale values either way).
 * Exported for symmetry tests.
 */
export const STARGAZE_OWN_KEYS = [
  "--stargaze-sky",
  "--stargaze-deep",
  "--stargaze-card",
  "--stargaze-border",
  "--stargaze-glow",
  "--stargaze-glow-soft",
  "--stargaze-star-dim",
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--muted",
  "--muted-foreground",
  "--border",
  "--border-soft",
  "--accent",
  "--color-ink-900",
  "--color-ink-700",
  "--color-ink-500",
  "--color-ink-300",
  "--color-ink-100",
  "--color-blush-50",
  "--color-blush-100",
  "--color-blush-200",
  "--color-blush-300",
  "--color-blush-400",
  "--color-blush-500",
  "--color-sage-50",
  "--color-sage-100",
  "--color-sage-200",
  "--color-sage-300",
  "--color-sage-400",
];

/**
 * Removes all night-written inline tokens so the stylesheet + palette vars
 * underneath show through again. Call before applyPaletteVars when leaving
 * Stargaze mode.
 */
export function clearStargazeVars(): void {
  if (typeof document === "undefined") return;
  const style = document.documentElement.style;
  for (const k of STARGAZE_OWN_KEYS) style.removeProperty(k);
}

export function readStoredStargaze(): boolean {
  return getStored(STARGAZE_STORAGE_KEY, "0") === "1";
}

export function persistStargaze(on: boolean): void {
  persist(STARGAZE_STORAGE_KEY, on ? "1" : "0");
}
