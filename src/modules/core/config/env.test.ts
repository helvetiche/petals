import { describe, expect, it } from "vitest";
import { resolveFrontendEnv } from "@/modules/core/config/env";

describe("frontend env", () => {
  it("uses defaults when empty", () => {
    const env = resolveFrontendEnv({});
    expect(env.logLevel).toBe("warn");
  });

  it("honours overrides", () => {
    const env = resolveFrontendEnv({
      VITE_LOG_LEVEL: "debug",
    });
    expect(env.logLevel).toBe("debug");
  });

  it("falls back on invalid log level", () => {
    expect(resolveFrontendEnv({ VITE_LOG_LEVEL: "verbose" }).logLevel).toBe(
      "warn",
    );
  });
});
