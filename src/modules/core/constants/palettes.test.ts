import { describe, expect, it } from "vitest";
import {
  DEFAULT_PALETTE_ID,
  PALETTES,
  getPaletteById,
} from "@/modules/core/constants/palettes";

describe("palettes", () => {
  it("has 18 palettes with unique ids", () => {
    expect(PALETTES).toHaveLength(18);
    const ids = PALETTES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("exposes the default palette", () => {
    expect(DEFAULT_PALETTE_ID).toBe("blush-sage");
    expect(getPaletteById(DEFAULT_PALETTE_ID)?.id).toBe(DEFAULT_PALETTE_ID);
  });

  it("returns undefined for unknown ids", () => {
    expect(getPaletteById("nope")).toBeUndefined();
  });

  it("every palette defines background + primary tokens", () => {
    for (const p of PALETTES) {
      expect(p.vars["--background"]).toMatch(/^#/);
      expect(p.vars["--primary"]).toMatch(/^#/);
    }
  });
});
