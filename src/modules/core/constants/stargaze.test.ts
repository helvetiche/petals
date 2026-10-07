import { describe, expect, it } from "vitest";
import {
  STARGAZE_DEFAULT_DEPTH,
  STARGAZE_OWN_KEYS,
  applyStargazeVars,
  clearStargazeVars,
  depthLabel,
  getStargazeColors,
  getStargazeSky,
} from "@/modules/core/constants/stargaze";
import { getPaletteById } from "@/modules/core/constants/palettes";
import { applyPaletteVars } from "@/modules/core/utils/palette";
import { mixHex } from "@/modules/core/utils/favicon";

describe("stargaze", () => {
  it("blends hex colors", () => {
    expect(mixHex("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mixHex("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("falls back to blush-sage for unknown palettes", () => {
    expect(getStargazeSky("nope").sky).toBe(getStargazeSky("blush-sage").sky);
  });

  it("reproduces base sky at default depth", () => {
    const base = getStargazeSky("blush-sage");
    const atDefault = getStargazeColors("blush-sage", STARGAZE_DEFAULT_DEPTH);
    expect(atDefault.sky.toLowerCase()).toBe(base.sky.toLowerCase());
    expect(atDefault.deep.toLowerCase()).toBe(base.deep.toLowerCase());
    expect(atDefault.card.toLowerCase()).toBe(base.card.toLowerCase());
  });

  it("scales starDim with depth", () => {
    const dusk = getStargazeColors("blush-sage", 0);
    const abyss = getStargazeColors("blush-sage", 100);
    expect(dusk.starDim).toBeCloseTo(0.45, 5);
    expect(abyss.starDim).toBeCloseTo(1, 5);
  });

  it("labels depths", () => {
    expect(depthLabel(0)).toBe("Dusk");
    expect(depthLabel(40)).toBe("Twilight");
    expect(depthLabel(70)).toBe("Midnight");
    expect(depthLabel(100)).toBe("Abyss");
  });

  it("clearStargazeVars removes everything applyStargazeVars writes", () => {
    document.documentElement.removeAttribute("style");
    const style = document.documentElement.style;
    const baseline = new Map(
      STARGAZE_OWN_KEYS.map((k) => [k, style.getPropertyValue(k)]),
    );

    applyStargazeVars("deep-violet", STARGAZE_DEFAULT_DEPTH);
    // Night mode must actually own border + canvas tokens inline.
    expect(style.getPropertyValue("--border")).not.toBe("");
    expect(style.getPropertyValue("--background")).not.toBe("");
    expect(style.getPropertyValue("--color-blush-200")).not.toBe("");

    clearStargazeVars();
    for (const k of STARGAZE_OWN_KEYS) {
      expect(style.getPropertyValue(k), k).toBe(baseline.get(k));
    }
  });

  it("leaving night mode restores the exact fresh-load day state", () => {
    document.documentElement.removeAttribute("style");
    const style = document.documentElement.style;
    const palette = getPaletteById("blush-sage")!;

    const snapshot = () => {
      const map = new Map<string, string>();
      for (let i = 0; i < style.length; i++) {
        const k = style[i];
        map.set(k, style.getPropertyValue(k));
      }
      return map;
    };

    // Fresh day load.
    applyPaletteVars(palette);
    const freshDay = snapshot();

    // Enter + leave night (the toggle-off path used by useStargaze).
    applyStargazeVars("blush-sage", STARGAZE_DEFAULT_DEPTH);
    clearStargazeVars();
    applyPaletteVars(palette);

    expect(snapshot()).toEqual(freshDay);
  });
});
