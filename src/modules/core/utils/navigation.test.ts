import { describe, expect, it } from "vitest";
import {
  hashForNav,
  navSlug,
  parseHashToNav,
  resolveLegacyNav,
} from "@/modules/core/utils/navigation";

const LABELS = ["Bloom Space", "Courses", "Library", "Assessments", "Settings"];

describe("navigation utils", () => {
  it("slugifies labels", () => {
    expect(navSlug("Bloom Space")).toBe("bloom space");
    expect(navSlug("  Courses ")).toBe("courses");
  });

  it("builds canonical hashes", () => {
    expect(hashForNav("Courses")).toBe("#/courses");
    expect(hashForNav("Bloom Space")).toBe("#/bloom space");
  });

  it("parses hashes case-insensitively", () => {
    expect(parseHashToNav("#/courses", LABELS)).toBe("Courses");
    expect(parseHashToNav("#courses", LABELS)).toBe("Courses");
    expect(parseHashToNav("#/Courses?x=1", LABELS)).toBe("Courses");
  });

  it("resolves legacy dashboard alias", () => {
    expect(parseHashToNav("#/dashboard", LABELS)).toBe("Bloom Space");
    expect(resolveLegacyNav("Dashboard")).toBe("Bloom Space");
    expect(resolveLegacyNav("dashboard")).toBe("Bloom Space");
  });

  it("returns null for unknown or empty hashes", () => {
    expect(parseHashToNav("", LABELS)).toBeNull();
    expect(parseHashToNav("#/", LABELS)).toBeNull();
    expect(parseHashToNav("#/nope", LABELS)).toBeNull();
  });
});
