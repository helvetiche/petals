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
  });

  it("parses hashes case-insensitively", () => {
    expect(parseHashToNav("#/explore", LABELS)).toBe("Explore");
    expect(parseHashToNav("#explore", LABELS)).toBe("Explore");
    expect(parseHashToNav("#/Explore?x=1", LABELS)).toBe("Explore");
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
