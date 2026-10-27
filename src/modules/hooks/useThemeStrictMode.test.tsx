import { StrictMode } from "react";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { usePalette } from "@/modules/hooks/usePalette";
import { useStargaze } from "@/modules/hooks/useStargaze";
import { applyThemeState } from "@/modules/core/utils/theme";
import { getPaletteById } from "@/modules/core/constants/palettes";
import { applyPaletteVars } from "@/modules/core/utils/palette";
import {
  STARGAZE_DEFAULT_DEPTH,
  getStargazeColors,
} from "@/modules/core/constants/stargaze";

const PALETTE_KEY = "petals-palette";
const STARGAZE_KEY = "petals-stargaze";
const DEPTH_KEY = "petals-stargaze-depth";

/** Same hook declaration order as App: palette first, stargaze last. */
function useTheme() {
  const { paletteId } = usePalette();
  const { stargaze, depth } = useStargaze(paletteId);
  return { paletteId, stargaze, depth };
}

const inline = (k: string) =>
  document.documentElement.style.getPropertyValue(k);

describe("theme fresh mount", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("style");
    document.documentElement.classList.remove("stargaze");
  });

  it("mounts the FULL night token set when stargaze is stored on", () => {
    localStorage.setItem(PALETTE_KEY, "lavender-dream");
    localStorage.setItem(STARGAZE_KEY, "1");
    localStorage.setItem(DEPTH_KEY, String(STARGAZE_DEFAULT_DEPTH));

    renderHook(() => useTheme(), {
      wrapper: ({ children }) => <StrictMode>{children}</StrictMode>,
    });

    const sky = getStargazeColors("lavender-dream", STARGAZE_DEFAULT_DEPTH);
    const palette = getPaletteById("lavender-dream")!;
    expect(inline("--background")).toBe(sky.sky);
    expect(inline("--border")).toBe(sky.border);
    expect(inline("--color-blush-200")).toBe(sky.border);
    expect(inline("--color-sage-200")).toBe(sky.border);
    expect(inline("--card")).toBe(sky.card);
    expect(inline("--foreground")).toBe("#F3EFE7");
    expect(inline("--color-ink-900")).toBe("#F3EFE7");
    // Accent ramp stays the palette's own, so buttons follow the theme.
    expect(inline("--color-sage-700")).toBe(palette.vars["--color-sage-700"]);
    expect(document.documentElement.classList.contains("stargaze")).toBe(true);
  });

  it("establishes the palette accent on a cold night boot (pre-render)", () => {
    // Simulates main.tsx applying the stored theme before React mounts, so a
    // crash during the first render still lands on a fully themed screen.
    applyThemeState(true, "deep-violet", STARGAZE_DEFAULT_DEPTH);

    const palette = getPaletteById("deep-violet")!;
    const sky = getStargazeColors("deep-violet", STARGAZE_DEFAULT_DEPTH);
    expect(inline("--background")).toBe(sky.sky);
    expect(inline("--color-ink-900")).toBe("#F3EFE7");
    expect(inline("--color-sage-700")).toBe(palette.vars["--color-sage-700"]);
  });

  it("mounts a clean day token set when stargaze is stored off", () => {
    localStorage.setItem(PALETTE_KEY, "lavender-dream");
    localStorage.setItem(STARGAZE_KEY, "0");

    renderHook(() => useTheme(), {
      wrapper: ({ children }) => <StrictMode>{children}</StrictMode>,
    });

    const palette = getPaletteById("lavender-dream")!;
    expect(inline("--background")).toBe(palette.vars["--background"]);
    expect(inline("--border")).toBe(palette.vars["--border"]);
    expect(inline("--color-blush-200")).toBe(palette.vars["--color-blush-200"]);
    expect(inline("--card")).toBe("");
    expect(inline("--foreground")).toBe("");
    expect(inline("--stargaze-card")).toBe("");
    expect(document.documentElement.classList.contains("stargaze")).toBe(false);
  });

  it("recovers the full night state after a stale day write (StrictMode replay)", () => {
    // Reproduces the dev fresh-load interleaving that caused the report:
    // night applied (S1), then the palette effect's replay re-asserted day
    // tokens (P2) while the old stargaze effect saw "no change" and skipped
    // (S2) — leaving night text on day surfaces with pale, heavy-looking
    // borders on dark cards until the theme was touched again.
    const palette = getPaletteById("lavender-dream")!;
    const sky = getStargazeColors("lavender-dream", STARGAZE_DEFAULT_DEPTH);

    applyThemeState(true, "lavender-dream", STARGAZE_DEFAULT_DEPTH);
    applyPaletteVars(palette); // stale P2-style clobber

    // The hybrid mid-state: day canvas tokens, night-only tokens intact.
    expect(inline("--background")).toBe(palette.vars["--background"]);
    expect(inline("--border")).toBe(palette.vars["--border"]);
    expect(inline("--card")).toBe(sky.card);

    // The fixed second pass unconditionally restores the full night state.
    applyThemeState(true, "lavender-dream", STARGAZE_DEFAULT_DEPTH);
    expect(inline("--background")).toBe(sky.sky);
    expect(inline("--border")).toBe(sky.border);
    expect(inline("--color-blush-200")).toBe(sky.border);
    expect(inline("--color-sage-200")).toBe(sky.border);
    expect(inline("--color-blush-50")).toContain(sky.card);
    expect(inline("--card")).toBe(sky.card);
    expect(inline("--foreground")).toBe("#F3EFE7");
  });
});
