import { describe, expect, it } from "vitest";
import {
  createMaterialId,
  hashForMaterial,
  MATERIAL_ID_PATTERN,
  materialIdFromHash,
  sha256Hex,
} from "./materialId";

const encoder = new TextEncoder();

describe("sha256", () => {
  it("matches the standard vectors", () => {
    expect(sha256Hex(encoder.encode(""))).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
    expect(sha256Hex(encoder.encode("abc"))).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

describe("createMaterialId", () => {
  it("uses the 4-4-4-3-4 hex shape", () => {
    const id = createMaterialId();
    expect(id).toMatch(MATERIAL_ID_PATTERN);
    expect(id.replace(/-/g, "")).toHaveLength(19);
  });

  it("does not repeat across a burst of ids", () => {
    const ids = new Set(Array.from({ length: 500 }, createMaterialId));
    expect(ids.size).toBe(500);
  });
});

describe("material route", () => {
  it("round-trips an id through the hash", () => {
    const id = createMaterialId();
    expect(hashForMaterial(id)).toBe(`#/builder/${id}`);
    expect(materialIdFromHash(hashForMaterial(id))).toBe(id);
  });

  it("keeps early-session ids (quiz_<uuid>) addressable", () => {
    const legacy = "quiz_7f4c2f0e-2f0a-4f0e-9d5f-3a5b1c2d3e4f";
    expect(materialIdFromHash(hashForMaterial(legacy))).toBe(legacy);
  });

  it("returns null for the bare builder and other routes", () => {
    expect(materialIdFromHash("#/builder")).toBeNull();
    expect(materialIdFromHash("#/builder/")).toBeNull();
    expect(materialIdFromHash("#/garden")).toBeNull();
  });
});
