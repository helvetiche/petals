import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal";

afterEach(cleanup);

function openModal(props?: Omit<Partial<Parameters<typeof Modal>[0]>, "onClose">) {
  const onClose = vi.fn();
  render(
    <Modal open title="Session complete" onClose={onClose} {...props}>
      <p>Modal body</p>
    </Modal>,
  );
  return onClose;
}

describe("Modal", () => {
  it("renders nothing when closed", () => {
    render(
      <Modal open={false} title="Hidden" onClose={vi.fn()}>
        <p>Never seen</p>
      </Modal>,
    );

    expect(screen.queryByTestId("themed-modal")).toBeNull();
    expect(screen.queryByText("Never seen")).toBeNull();
  });

  it("renders an accessible dialog with title and body when open", () => {
    openModal({ description: "You kept your streak alive." });

    const dialog = screen.getByTestId("themed-modal");
    expect(dialog.getAttribute("role")).toBe("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(
      screen.getByRole("heading", { name: "Session complete" }),
    ).toBeDefined();
    expect(screen.getByText("Modal body")).toBeDefined();
    expect(
      screen.getByText("You kept your streak alive."),
    ).toBeDefined();
  });

  it("closes via the close button", () => {
    const onClose = openModal();

    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on overlay pointer dismissal by default", () => {
    const onClose = openModal();

    fireEvent.click(screen.getByTestId("themed-overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps the veil non-dismissable when dismissOnOverlay is false", () => {
    const onClose = openModal({ dismissOnOverlay: false });

    fireEvent.click(screen.getByTestId("themed-overlay"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on Escape by default", () => {
    const onClose = openModal();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ignores Escape when dismissOnEscape is false", () => {
    const onClose = openModal({ dismissOnEscape: false });

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("applies size variants to the panel", () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Wide" size="lg" onClose={onClose}>
        <p>Body</p>
      </Modal>,
    );

    expect(screen.getByTestId("themed-modal").className).toContain(
      "max-w-2xl",
    );
  });
});
