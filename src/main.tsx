import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { ErrorBoundary } from "@/modules/ui/primitives/ErrorBoundary";
import { logger } from "@/modules/core/utils/logger";
import { reportWebVitals } from "@/modules/core/utils/webVitals";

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
const disposeWebVitals = reportWebVitals();
window.addEventListener("pagehide", (event) => {
  // Keep observers alive when the page enters the back/forward cache.
  if (!event.persisted) disposeWebVitals();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary label="root">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
