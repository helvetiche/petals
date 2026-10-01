/**
 * Minimal leveled logger for the frontend.
 * - Respects VITE_LOG_LEVEL (debug < info < warn < error).
 * - Never throws.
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

function emit(level: LogLevel, ...args: unknown[]): void {
  if (!enabled(level)) return;
  try {
    console[level](`[petals:${level}]`, ...args);
  } catch {
    // logger must never crash the app
  }
}

export const logger = {
  debug: (...args: unknown[]): void => emit("debug", ...args),
  info: (...args: unknown[]): void => emit("info", ...args),
  warn: (...args: unknown[]): void => emit("warn", ...args),
  error: (...args: unknown[]): void => emit("error", ...args),
  reportError(error: unknown, context?: Record<string, unknown>): void {
    emit("error", error, context ?? {});
  },
};
