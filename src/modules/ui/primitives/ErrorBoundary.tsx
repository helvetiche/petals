import { Component, type ReactNode, type ErrorInfo } from "react";
import { logger } from "@/modules/core/utils/logger";
import { ErrorFallback } from "./ErrorFallback";

type Props = {
  children: ReactNode;
  /** Logged with the report; never shown to the learner. */
  label?: string;
  /** Full-page recovery for the root boundary, inline card for features. */
  variant?: "page" | "section";
  /** Extra cleanup before a retry re-mounts the failed subtree. */
  onReset?: () => void;
};

type State = { hasError: boolean };

/**
 * Isolated error boundary per feature — prevents one module crash
 * from taking down the entire app. Reliability primitive.
 *
 * The thrown error is reported to the logger but never rendered: the UI shows
 * a branded recovery screen instead of a stack trace or raw message.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.reportError(error, {
      boundary: this.props.label ?? "unknown",
      componentStack: info.componentStack,
    });
  }

  private handleRetry = (): void => {
    this.props.onReset?.();
    this.setState({ hasError: false });
  };

  private handleReload = (): void => {
    if (typeof window !== "undefined") window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          variant={this.props.variant}
          onRetry={this.handleRetry}
          onReload={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}
