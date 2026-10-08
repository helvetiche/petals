/**
 * Minimal leveled logger for the frontend.
 * - Respects VITE_LOG_LEVEL (debug < info < warn < error).
 * - Never throws.
 * - Scrubs PII before emitting so a future remote sink (Sentry, etc.)
 *   never receives raw emails / tokens / oversized blobs.
 */

import { env } from "@/modules/core/config/env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function enabled(level: LogLevel): boolean {
  return ORDER[level] >= ORDER[env.logLevel];
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const BEARER_RE = /(bearer\s+[a-z0-9\-._~+/=]+)/gi;
const MAX_STRING = 500;
const MAX_CONTEXT_KEYS = 20;

function scrubString(s: string): string {
  const truncated = s.length > MAX_STRING ? `${s.slice(0, MAX_STRING)}…` : s;
  return truncated
    .replace(EMAIL_RE, "[redacted-email]")
    .replace(BEARER_RE, "bearer [redacted]");
}

function scrub(value: unknown, depth = 0): unknown {
  if (typeof value === "string") return scrubString(value);
  if (value instanceof Error) {
    return { name: value.name, message: scrubString(value.message) };
  }
  if (Array.isArray(value))
    return value.slice(0, 20).map((v) => scrub(v, depth + 1));
  if (value && typeof value === "object") {
    if (depth > 3) return "[truncated]";
    const entries = Object.entries(value).slice(0, MAX_CONTEXT_KEYS);
    return Object.fromEntries(
      entries.map(([k, v]) => {
        if (/token|secret|password|api[_-]?key|auth/i.test(k)) {
          return [k, "[redacted]"];
        }
        return [k, scrub(v, depth + 1)];
      }),
    );
  }
  return value;
}

function emit(level: LogLevel, ...args: unknown[]): void {
  if (!enabled(level)) return;
  try {
    console[level](`[petals:${level}]`, ...args.map((a) => scrub(a)));
  } catch {
    // logger must never crash the app
  }
}

export const logger = {
  debug: (...args: unknown[]): void => emit("debug", ...args),
  reportError(error: unknown, context?: Record<string, unknown>): void {
    emit("error", error, context ?? {});
  },
};
