import { describe, expect, it } from "vitest";
import {
  buildFlowerFaviconSvg,
  getFaviconColors,
  mixHex,
  toFaviconUrl,
} from "@/modules/core/utils/favicon";

describe("favicon", () => {
  it("blends hex colors", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("resolves light-mode colors from palette vars", () => {
    const c = getFaviconColors("blush-sage", false);
    expect(c.bg).toBe("#FFF7F8");
    expect(c.petal).toBe("#6B8470");
    expect(c.themeColor).toBe(c.bg);
  });

  it("resolves stargaze colors from night sky", () => {
    const c = getFaviconColors("blush-sage", true, 70);
    expect(c.bg).toMatch(/^#/);
    expect(c.petal).toMatch(/^#/);
    expect(c.themeColor).toBe(c.bg);
  });

  it("builds an svg data url", () => {
    const colors = getFaviconColors("blush-sage", false);
    const svg = buildFlowerFaviconSvg(colors);
    expect(svg).toContain("<svg");
    expect(svg).toContain(colors.petal);
    expect(toFaviconUrl(svg)).toMatch(/^data:image\/svg\+xml,/);
  });
});
