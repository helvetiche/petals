import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Overlay } from "./Overlay";

afterEach(cleanup);

describe("Overlay", () => {
  it("renders the theme-aware veil", () => {
    render(<Overlay />);

    const veil = screen.getByTestId("themed-overlay");
    expect(veil.className).toContain("themed-overlay");
    expect(veil.getAttribute("aria-hidden")).toBe("true");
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
