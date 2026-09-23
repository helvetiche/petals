import { describe, expect, it } from "vitest";
import { resolveFrontendEnv } from "@/modules/core/config/env";

describe("frontend env", () => {
  it("uses defaults when empty", () => {
    const env = resolveFrontendEnv({});
    expect(env.appName).toBe("Petals Learn");
    expect(env.defaultPalette).toBe("blush-sage");
    expect(env.enableStargaze).toBe(true);
    expect(env.logLevel).toBe("warn");
  });

  it("honours overrides", () => {
    const env = resolveFrontendEnv({
      VITE_APP_NAME: "Demo",
      VITE_DEFAULT_PALETTE: "ocean-teal",
      VITE_ENABLE_STARGAZE: "false",
      VITE_LOG_LEVEL: "debug",
    });
    expect(env.appName).toBe("Demo");
    expect(env.defaultPalette).toBe("ocean-teal");
    expect(env.enableStargaze).toBe(false);
    expect(env.logLevel).toBe("debug");
  });

  it("falls back on invalid log level", () => {
    expect(resolveFrontendEnv({ VITE_LOG_LEVEL: "verbose" }).logLevel).toBe(
      "warn",
    );
  });
});
