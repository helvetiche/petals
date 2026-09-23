/**
 * Lightweight Web Vitals reporter — no dependency.
 * Reports LCP / CLS / INP once each via PerformanceObserver.
 * Safe no-op when APIs are unavailable (SSR, old browsers, tests).
 */

import { logger } from "@/modules/core/utils/logger";

export interface VitalSample {
  name: "LCP" | "CLS" | "INP";
  value: number;
}

export function reportWebVitals(
  onSample?: (sample: VitalSample) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const emit = (s: VitalSample): void => {
    try {
      onSample?.(s);
    } catch {
      // ignore consumer errors
    }
    logger.debug("web-vital", s);
  };

  const cleanups: Array<() => void> = [];
  try {
    if ("PerformanceObserver" in window) {
      const lcp = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1] as
          { startTime: number } | undefined;
        if (last) emit({ name: "LCP", value: last.startTime });
      });
      lcp.observe({ type: "largest-contentful-paint", buffered: true });
      cleanups.push(() => lcp.disconnect());

      let clsValue = 0;
      const cls = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as Array<{
          value?: number;
          hadRecentInput?: boolean;
        }>) {
          if (!e.hadRecentInput) clsValue += e.value ?? 0;
        }
        emit({ name: "CLS", value: clsValue });
      });
      cls.observe({ type: "layout-shift", buffered: true });
      cleanups.push(() => cls.disconnect());

      const inp = new PerformanceObserver((list) => {
        const entries = list.getEntries() as Array<{ duration?: number }>;
        const worst = Math.max(0, ...entries.map((e) => e.duration ?? 0));
        if (worst > 0) emit({ name: "INP", value: worst });
      });
      inp.observe({ type: "event", buffered: true });
      cleanups.push(() => inp.disconnect());
    }
  } catch {
    // performance APIs unavailable — no-op
  }
  return () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore
      }
    }
  };
}
