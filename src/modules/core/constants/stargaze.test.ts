import { describe, expect, it } from "vitest";
import {
  STARGAZE_DEFAULT_DEPTH,
  depthLabel,
  getStargazeColors,
  getStargazeSky,
} from "@/modules/core/constants/stargaze";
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
});
