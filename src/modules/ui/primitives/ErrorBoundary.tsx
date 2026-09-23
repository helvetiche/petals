import { Component, type ReactNode, type ErrorInfo } from "react";
import { logger } from "@/modules/core/utils/logger";

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
  label?: string;
};

type State = { hasError: boolean; error?: Error };

/**
 * Isolated error boundary per feature — prevents one module crash
 * from taking down the entire app. Reliability primitive.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.reportError(error, {
      boundary: this.props.label ?? "unknown",
      componentStack: info.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">
            Something went wrong in {this.props.label ?? "this section"}
          </p>
          <p className="mt-1 text-xs text-red-500">
            {this.state.error?.message ?? "Unknown error"}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: undefined })}
            className="mt-3 rounded-xl bg-white px-4 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-50"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
