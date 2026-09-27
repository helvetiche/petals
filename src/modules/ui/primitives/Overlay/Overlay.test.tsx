import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Overlay } from "./Overlay";

afterEach(cleanup);

describe("Overlay", () => {
  it("renders the theme-aware veil with default blur and dim", () => {
    render(<Overlay />);

    const veil = screen.getByTestId("themed-overlay");
    expect(veil.className).toContain("themed-overlay");
    expect(veil.getAttribute("data-blur")).toBe("md");
    expect(veil.getAttribute("data-dim")).toBe("medium");
    expect(veil.getAttribute("aria-hidden")).toBe("true");
  });

  it("applies blur and dim modifiers without changing the theme class", () => {
    render(<Overlay blur="lg" dim="strong" />);

    const veil = screen.getByTestId("themed-overlay");
    expect(veil.className).toContain("themed-overlay");
    expect(veil.className).toContain("themed-overlay--blur-lg");
    expect(veil.className).toContain("themed-overlay--strong");
  });

  it("calls onClose on pointer dismissal and signals affordance", () => {
    const onClose = vi.fn();
    render(<Overlay onClose={onClose} />);

    const veil = screen.getByTestId("themed-overlay");
    expect(veil.className).toContain("cursor-pointer");

    fireEvent.click(veil);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("is non-interactive when no onClose is provided", () => {
    render(<Overlay />);

    expect(screen.getByTestId("themed-overlay").className).not.toContain(
      "cursor-pointer",
    );
  });
});
