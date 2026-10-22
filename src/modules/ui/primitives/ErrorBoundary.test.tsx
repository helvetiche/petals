import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

let shouldThrow = true;

function Boom() {
  if (shouldThrow) throw new Error("secret internal failure");
  return <p>Recovered content</p>;
}

beforeEach(() => {
  shouldThrow = true;
  // React logs caught render errors; keep the test output readable.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("shows a branded section fallback without leaking the error", () => {
    render(
      <ErrorBoundary label="Garden">
        <Boom />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole("heading", { name: "This section needs a moment" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: /try again/i })).toBeTruthy();
    expect(screen.queryByText(/secret internal failure/i)).toBeNull();
    expect(screen.queryByText(/something went wrong/i)).toBeNull();
  });

  it("offers a full-page recovery screen for the root boundary", () => {
    render(
      <ErrorBoundary label="root" variant="page">
        <Boom />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole("heading", { name: "This page hit a snag" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: /reload app/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /try again/i })).toBeTruthy();
    expect(screen.queryByText(/secret internal failure/i)).toBeNull();
  });

  it("re-mounts the failed subtree when the learner retries", () => {
    render(
      <ErrorBoundary
        label="Garden"
        onReset={() => {
          shouldThrow = false;
        }}
      >
        <Boom />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    expect(screen.getByText("Recovered content")).toBeTruthy();
  });
});
