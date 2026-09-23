import {
  getPaletteById,
  DEFAULT_PALETTE_ID,
} from "@/modules/core/constants/palettes";
import {
  getStargazeColors,
  STARGAZE_DEFAULT_DEPTH,
} from "@/modules/core/constants/stargaze";

export interface FaviconColors {
  /** Rounded-square tile — page bg in light, night sky in Stargaze. */
  bg: string;
  /** Petals — palette primary in light, night glow in Stargaze. */
  petal: string;
  /** Light end of the petal gradient. */
  petalLight: string;
  /** Center disc — palette blush-300 in light, lifted glow in Stargaze. */
  center: string;
  /** Hairline ring around the tile. */
  ring: string;
  /** Value for <meta name="theme-color">. */
  themeColor: string;
}

/**
 * Resolve the favicon palette from theme state.
 * Light → palette vars. Stargaze → tinted night sky + glow petal.
 * Pure + testable — no DOM access.
 */
export function getFaviconColors(
  paletteId: string = DEFAULT_PALETTE_ID,
  stargaze = false,
  depth: number = STARGAZE_DEFAULT_DEPTH,
): FaviconColors {
  if (stargaze) {
    const sky = getStargazeColors(paletteId, depth);
    return {
      bg: sky.sky,
      petal: sky.glow,
      // White-lifted glow so the gradient still reads on the dark tile.
      petalLight: mixHex(sky.glow, "#FFFFFF", 0.35),
      // Bright tinted disc so the flower center pops at 16px.
      center: mixHex(sky.glow, "#FFFFFF", 0.65),
      ring: sky.border,
      themeColor: sky.sky,
    };
  }

  const palette = getPaletteById(paletteId);
  const vars = palette?.vars ?? {};
  const preview = (
    palette as unknown as
      | { preview?: { bg?: string; sage?: string } }
      | undefined
  )?.preview;

  const bg = vars["--background"] ?? preview?.bg ?? "#FFF7F8";
  const petal = vars["--primary"] ?? preview?.sage ?? "#6B8470";
  const petalLight =
    vars["--color-sage-400"] ?? vars["--color-blush-400"] ?? petal;
  const center =
    vars["--color-blush-300"] ??
    vars["--color-blush-200"] ??
    mixHex(petal, bg, 0.5);
  const ring = vars["--border"] ?? petalLight;

  return { bg, petal, petalLight, center, ring, themeColor: bg };
}

/** Linear blend of two #rrggbb colors. t=0 → a, t=1 → b. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const k = Math.min(1, Math.max(0, t));
  return (
    "#" +
    pa
      .map((v, i) =>
        Math.round(v + (pb[i] - v) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

/**
 * Flower mark on a rounded-square tile.
 * Six theme-colored petals around a contrasting center disc — reads at 16px.
 */
export function buildFlowerFaviconSvg({
  bg,
  petal,
  petalLight,
  center,
  ring,
}: Omit<FaviconColors, "themeColor">): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${petalLight}"/>` +
    `<stop offset="1" stop-color="${petal}"/>` +
    `</linearGradient></defs>` +
    `<rect x="2" y="2" width="60" height="60" rx="14" fill="${bg}"/>` +
    `<rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke="${ring}" stroke-width="1"/>` +
    `<g fill="url(#p)">` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11"/>` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11" transform="rotate(60 32 32)"/>` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11" transform="rotate(120 32 32)"/>` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11" transform="rotate(180 32 32)"/>` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11" transform="rotate(240 32 32)"/>` +
    `<ellipse cx="32" cy="18.5" rx="7.5" ry="11" transform="rotate(300 32 32)"/>` +
    `</g>` +
    `<circle cx="32" cy="32" r="8.5" fill="${center}" stroke="${petal}" stroke-width="1.5"/>` +
    `<circle cx="29.5" cy="29.5" r="2" fill="#FFFFFF" opacity="0.55"/>` +
    `</svg>`
  );
}

/** @deprecated Use buildFlowerFaviconSvg — kept for backwards compat. */
export const buildPetalFaviconSvg = buildFlowerFaviconSvg;

/** Encode the SVG as a data: URL suitable for <link rel="icon">. */
export function toFaviconUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Swap (or create) the <link rel="icon"> + <meta name="theme-color">.
 * No-op outside the DOM (SSR / tests).
 */
export function applyFavicon(colors: FaviconColors): void {
  if (typeof document === "undefined") return;
  const svg = buildFlowerFaviconSvg(colors);
  const url = toFaviconUrl(svg);

  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/svg+xml";
  link.href = url;

  let meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = colors.themeColor;
}
