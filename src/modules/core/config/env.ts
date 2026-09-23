/**
 * Frontend env — validated once, imported everywhere.
 * Only VITE_* keys are exposed to the client. No backend secrets here.
 */

export interface FrontendEnv {
  appName: string;
  defaultPalette: string;
  enableStargaze: boolean;
  logLevel: "debug" | "info" | "warn" | "error";
}

function readVite(key: string): string | undefined {
  try {
    const v = (import.meta as unknown as { env?: Record<string, string> })
      .env?.[key];
    return typeof v === "string" && v.length > 0 ? v : undefined;
  } catch {
    return undefined;
  }
}

const VALID_LOG_LEVELS = ["debug", "info", "warn", "error"] as const;

export function resolveFrontendEnv(
  raw: Record<string, string | undefined> = {},
): FrontendEnv {
  const pick = (k: string): string | undefined => raw[k] ?? readVite(k);

  const logLevelRaw = (pick("VITE_LOG_LEVEL") ?? "warn").toLowerCase();
  const logLevel = (VALID_LOG_LEVELS as readonly string[]).includes(logLevelRaw)
    ? (logLevelRaw as FrontendEnv["logLevel"])
    : "warn";

  return {
    appName: pick("VITE_APP_NAME") ?? "Petals Learn",
    defaultPalette: pick("VITE_DEFAULT_PALETTE") ?? "blush-sage",
    enableStargaze: (pick("VITE_ENABLE_STARGAZE") ?? "true") !== "false",
    logLevel,
  };
}

export const env: FrontendEnv = resolveFrontendEnv();
