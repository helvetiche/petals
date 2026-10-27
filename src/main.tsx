import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { ErrorBoundary } from "@/modules/ui/primitives/ErrorBoundary";
import { logger } from "@/modules/core/utils/logger";
import { reportWebVitals } from "@/modules/core/utils/webVitals";
import { getPlatform, isNative } from "@/modules/core/utils/platform";
import { readStoredPaletteId } from "@/modules/core/utils/palette";
import { applyThemeState } from "@/modules/core/utils/theme";
import {
  readStoredDepth,
  readStoredStargaze,
} from "@/modules/core/constants/stargaze";

/**
 * The theme used to be established only by the palette / Stargaze layout
 * effects inside App. If App threw during its first render those effects never
 * ran, so the root error screen rendered against a half-applied theme: the
 * pre-paint night sky from index.html with the stylesheet's day ink scale and
 * the default green accent (dark heading on a dark card, green buttons under a
 * violet palette). Establish the full token set before React mounts so any
 * crash screen is already on-theme.
 */
function applyStoredTheme(): void {
  applyThemeState(
    readStoredStargaze(),
    readStoredPaletteId(),
    readStoredDepth(),
  );
}

function applyPlatformFlags(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.platform = getPlatform();
  if (isNative()) root.dataset.native = "true";
}

/** In a native WebView, external http(s) must not replace the app route. */
function installExternalLinkHook(): void {
  if (typeof window === "undefined" || !isNative()) return;
  document.addEventListener("click", (event) => {
    const anchor = (event.target as HTMLElement | null)?.closest?.("a");
    const href = anchor?.getAttribute("href");
    if (!anchor || !href || !/^https?:\/\//i.test(href)) return;
    try {
      if (
        new URL(href, window.location.href).origin !== window.location.origin
      ) {
        event.preventDefault();
        window.open(href, "_blank", "noopener,noreferrer");
      }
    } catch {
      // malformed URL — let default handling apply
    }
  });
}

function installGlobalErrorHooks(): void {
  if (typeof window === "undefined") return;
  window.addEventListener("error", (event) => {
    logger.reportError(event.error ?? event.message, {
      source: "window.onerror",
    });
  });
  window.addEventListener("unhandledrejection", (event) => {
    logger.reportError(event.reason, { source: "unhandledrejection" });
  });
}

installGlobalErrorHooks();
applyPlatformFlags();
applyStoredTheme();
installExternalLinkHook();
const disposeWebVitals = reportWebVitals();
window.addEventListener("pagehide", (event) => {
  // Keep observers alive when the page enters the back/forward cache.
  if (!event.persisted) disposeWebVitals();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary label="root" variant="page">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
