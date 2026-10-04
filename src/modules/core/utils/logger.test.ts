import { describe, expect, it, vi } from "vitest";
import { logger } from "@/modules/core/utils/logger";

describe("logger", () => {
  it("reportError never throws", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => logger.reportError(new Error("x"), { a: 1 })).not.toThrow();
    spy.mockRestore();
  });
});
