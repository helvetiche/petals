/**
 * Minimal leveled logger for the frontend.
 * - Respects VITE_LOG_LEVEL (debug < info < warn < error).
 * - Never throws; falls back to console.
 * - Single hook point for future Sentry/PostHog forwarding.
 */

import { env } from "@/modules/core/config/env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export interface LogSink {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

let sink: LogSink = console;
let minLevel: LogLevel = env.logLevel;

export function setLogSink(next: LogSink): void {
  sink = next;
}

export function setLogLevel(next: LogLevel): void {
  minLevel = next;
}

function enabled(level: LogLevel): boolean {
  return ORDER[level] >= ORDER[minLevel];
}

function emit(level: LogLevel, ...args: unknown[]): void {
  if (!enabled(level)) return;
  try {
    sink[level](`[petals:${level}]`, ...args);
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
    // Future: forward to Sentry here when VITE_SENTRY_DSN is set.
  },
};
