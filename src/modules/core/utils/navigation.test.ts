import { describe, expect, it } from "vitest";
import {
  hashForNav,
  navSlug,
  parseHashToNav,
  resolveLegacyNav,
} from "@/modules/core/utils/navigation";

const LABELS = ["Garden", "Explore", "My Shelf", "Settings"];

describe("navigation utils", () => {
  it("slugifies labels", () => {
    expect(navSlug("Garden")).toBe("garden");
    expect(navSlug("  Explore ")).toBe("explore");
  });

  it("builds canonical hashes", () => {
    expect(hashForNav("Explore")).toBe("#/explore");
    expect(hashForNav("Garden")).toBe("#/garden");
    expect(hashForNav("My Shelf")).toBe("#/my%20shelf");
  });

  it("parses hashes case-insensitively", () => {
    expect(parseHashToNav("#/explore", LABELS)).toBe("Explore");
    expect(parseHashToNav("#explore", LABELS)).toBe("Explore");
    expect(parseHashToNav("#/Explore?x=1", LABELS)).toBe("Explore");
  });

  it("survives the percent-encoding browsers apply to a space", () => {
    // `location.hash = "#/my shelf"` is reported back as "#/my%20shelf".
    expect(parseHashToNav("#/my%20shelf", LABELS)).toBe("My Shelf");
    expect(parseHashToNav("#/my shelf", LABELS)).toBe("My Shelf");
    // A malformed escape must not throw.
    expect(parseHashToNav("#/%E0%A4%A", LABELS)).toBeNull();
  });

  it("resolves legacy aliases", () => {
    expect(parseHashToNav("#/dashboard", LABELS)).toBe("Garden");
    expect(parseHashToNav("#/courses", LABELS)).toBe("Explore");
    expect(parseHashToNav("#/library", LABELS)).toBe("My Shelf");
    expect(resolveLegacyNav("Dashboard")).toBe("Garden");
    expect(resolveLegacyNav("Bloom Space")).toBe("Garden");
    expect(resolveLegacyNav("Courses")).toBe("Explore");
    expect(resolveLegacyNav("Library")).toBe("My Shelf");
  });

  it("returns null for unknown or empty hashes", () => {
    expect(parseHashToNav("", LABELS)).toBeNull();
    expect(parseHashToNav("#/", LABELS)).toBeNull();
    expect(parseHashToNav("#/nope", LABELS)).toBeNull();
  });
});
