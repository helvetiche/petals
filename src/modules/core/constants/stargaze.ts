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

export interface StargazeSky {
  /** Main night canvas — tinted black derived from the palette. */
  sky: string;
  /** Deeper end of the vertical gradient. */
  deep: string;
  /** Surface color for cards / panels at night. */
  card: string;
  /** Hairline border color at night. */
  border: string;
  /** Accent glow used for nebulas + star tint (usually the palette accent). */
  glow: string;
  /** Muted glow for large soft washes. */
  glowSoft: string;
}

export const STARGAZE_STORAGE_KEY = "petals-stargaze";

export const STARGAZE_SKIES: Record<string, StargazeSky> = {
  "blush-sage": {
    sky: "#0D1412",
    deep: "#070C0B",
    card: "#15201C",
    border: "rgba(143,169,139,0.22)",
    glow: "#8FA98B",
    glowSoft: "rgba(143,169,139,0.16)",
  },
  "peach-moss": {
    sky: "#121410",
    deep: "#0A0C08",
    card: "#1A1E16",
    border: "rgba(224,160,112,0.22)",
    glow: "#E0A070",
    glowSoft: "rgba(224,160,112,0.15)",
  },
  "sky-stone": {
    sky: "#0C1218",
    deep: "#070B0F",
    card: "#141D25",
    border: "rgba(138,154,179,0.24)",
    glow: "#8A9AB3",
    glowSoft: "rgba(138,154,179,0.16)",
  },
  "lavender-clay": {
    sky: "#151114",
    deep: "#0D090B",
    card: "#201A1E",
    border: "rgba(194,160,184,0.22)",
    glow: "#C2A0B8",
    glowSoft: "rgba(194,160,184,0.15)",
  },
  "deep-violet": {
    sky: "#100C22",
    deep: "#0A0716",
    card: "#1A1533",
    border: "rgba(155,122,196,0.26)",
    glow: "#9B7AC4",
    glowSoft: "rgba(155,122,196,0.18)",
  },
  "plum-noir": {
    sky: "#170E14",
    deep: "#0F080D",
    card: "#23141C",
    border: "rgba(201,154,184,0.24)",
    glow: "#C99AB8",
    glowSoft: "rgba(201,154,184,0.16)",
  },
  "midnight-indigo": {
    sky: "#0D1224",
    deep: "#080B17",
    card: "#161C36",
    border: "rgba(107,122,184,0.26)",
    glow: "#6B7AB8",
    glowSoft: "rgba(107,122,184,0.18)",
  },
  "obsidian-violet": {
    sky: "#110E1F",
    deep: "#0A0813",
    card: "#1B1630",
    border: "rgba(176,152,208,0.26)",
    glow: "#B098D0",
    glowSoft: "rgba(176,152,208,0.17)",
  },
  "arctic-frost": {
    sky: "#0A161E",
    deep: "#060E13",
    card: "#12222C",
    border: "rgba(138,176,200,0.24)",
    glow: "#8AB0C8",
    glowSoft: "rgba(138,176,200,0.16)",
  },
  "forest-moss": {
    sky: "#0C130C",
    deep: "#070C07",
    card: "#141E13",
    border: "rgba(138,173,132,0.22)",
    glow: "#8AAD84",
    glowSoft: "rgba(138,173,132,0.15)",
  },
  "sunset-coral": {
    sky: "#170F0B",
    deep: "#0F0806",
    card: "#231712",
    border: "rgba(232,168,138,0.24)",
    glow: "#E8A88A",
    glowSoft: "rgba(232,168,138,0.16)",
  },
  "ocean-teal": {
    sky: "#0A1513",
    deep: "#060D0C",
    card: "#12211E",
    border: "rgba(107,176,160,0.24)",
    glow: "#6BB0A0",
    glowSoft: "rgba(107,176,160,0.16)",
  },
  "berry-wine": {
    sky: "#150D12",
    deep: "#0D070A",
    card: "#20131B",
    border: "rgba(184,122,160,0.24)",
    glow: "#B87AA0",
    glowSoft: "rgba(184,122,160,0.16)",
  },
  "desert-sand": {
    sky: "#14100C",
    deep: "#0C0806",
    card: "#1F1812",
    border: "rgba(201,184,160,0.22)",
    glow: "#C9B8A0",
    glowSoft: "rgba(201,184,160,0.15)",
  },
  "lavender-dream": {
    sky: "#110D22",
    deep: "#0A0715",
    card: "#1C1535",
    border: "rgba(184,160,214,0.26)",
    glow: "#B8A0D6",
    glowSoft: "rgba(184,160,214,0.18)",
  },
  "charcoal-mint": {
    sky: "#0B1311",
    deep: "#060C0B",
    card: "#13201D",
    border: "rgba(138,173,154,0.22)",
    glow: "#8AAD9A",
    glowSoft: "rgba(138,173,154,0.15)",
  },
  "sunset-amber": {
    sky: "#151007",
    deep: "#0D0904",
    card: "#201809",
    border: "rgba(232,184,107,0.24)",
    glow: "#E8B86B",
    glowSoft: "rgba(232,184,107,0.16)",
  },
  "nordic-slate": {
    sky: "#0D1216",
    deep: "#070A0D",
    card: "#151D23",
    border: "rgba(168,180,194,0.24)",
    glow: "#A8B4C2",
    glowSoft: "rgba(168,180,194,0.16)",
  },
};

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
