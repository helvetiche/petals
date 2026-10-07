import { describe, expect, it, beforeEach } from "vitest";
import { PALETTES, getPaletteById } from "@/modules/core/constants/palettes";
import { applyPaletteVars } from "@/modules/core/utils/palette";

function inlineVars(): Record<string, string> {
  const out: Record<string, string> = {};
  const style = document.documentElement.style;
  for (let i = 0; i < style.length; i++) {
    const k = style[i];
    out[k] = style.getPropertyValue(k);
  }
  return out;
}

describe("applyPaletteVars", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("style");
  });

  it("applies every var of the palette inline", () => {
    const palette = getPaletteById("deep-violet")!;
    applyPaletteVars(palette);
    for (const [k, v] of Object.entries(palette.vars)) {
      expect(document.documentElement.style.getPropertyValue(k)).toBe(v);
    }
  });

  it("purges keys owned by other palettes so switching never leaks", () => {
    // deep-violet defines --color-ink-* overrides; blush-sage does not.
    const violet = getPaletteById("deep-violet")!;
    const blush = getPaletteById("blush-sage")!;
    expect(violet.vars["--color-ink-500"]).toBeDefined();
    expect(blush.vars["--color-ink-500"]).toBeUndefined();

    applyPaletteVars(violet);
    expect(
      document.documentElement.style.getPropertyValue("--color-ink-500"),
    ).toBe(violet.vars["--color-ink-500"]);

    // Switching to blush-sage must drop the stale ink override so the
    // stylesheet default shows through again (fresh-load identical state).
    applyPaletteVars(blush);
    expect(
      document.documentElement.style.getPropertyValue("--color-ink-500"),
    ).toBe("");
    expect(document.documentElement.style.getPropertyValue("--border")).toBe(
      blush.vars["--border"],
    );
  });

  it("re-applying the same palette is idempotent", () => {
    const palette = getPaletteById("peach-moss")!;
    applyPaletteVars(palette);
    const first = inlineVars();
    applyPaletteVars(palette);
    expect(inlineVars()).toEqual(first);
  });

  it("releases the pre-paint inline background so --background stays live", () => {
    document.documentElement.style.background = "#FFFBF7";
    applyPaletteVars(getPaletteById("peach-moss")!);
    expect(document.documentElement.style.background).toBe("");
    expect(
      document.documentElement.style.getPropertyValue("--background"),
    ).toBe(getPaletteById("peach-moss")!.vars["--background"]);
  });

  it("every palette covers the same core semantic tokens", () => {
    for (const p of PALETTES) {
      for (const k of ["--background", "--border", "--primary", "--ring"]) {
        expect(p.vars[k], `${p.id} missing ${k}`).toMatch(/^#/);
      }
    }
  });
});
