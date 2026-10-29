import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuilderTopBar } from "./BuilderTopBar";

const baseProps = {
  title: "Photosynthesis",
  onTitleChange: vi.fn(),
  description: "",
  onDescriptionChange: vi.fn(),
  previewing: false,
  onTogglePreview: vi.fn(),
  onSave: vi.fn(),
  savedLabel: "",
  coverImageId: "",
  onCoverChange: vi.fn(),
  onClose: vi.fn(),
  onOpenLibrary: vi.fn(),
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("BuilderTopBar", () => {
  it("keeps every builder action behind the hamburger", () => {
    render(<BuilderTopBar {...baseProps} />);

    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));

    expect(screen.getByRole("menu", { name: "Builder actions" })).toBeTruthy();
    for (const name of ["Open quizzes", "Preview", "Save draft"]) {
      expect(screen.getByRole("menuitem", { name })).toBeTruthy();
    }
  });

  it("counts up from the last successful save", () => {
    const savedAt = Date.now() - 65_000;
    render(<BuilderTopBar {...baseProps} savedAt={savedAt} />);

    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));
    expect(screen.getByText(/last saved 1m 05s ago/i)).toBeTruthy();

    act(() => vi.advanceTimersByTime(2_000));
    expect(screen.getByText(/last saved 1m 07s ago/i)).toBeTruthy();
  });

  it("saves on demand and flips Preview to Back to editing", () => {
    const onSave = vi.fn();
    const { rerender } = render(
      <BuilderTopBar {...baseProps} onSave={onSave} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Save draft" }));
    expect(onSave).toHaveBeenCalledTimes(1);

    rerender(<BuilderTopBar {...baseProps} onSave={onSave} previewing />);
    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));
    expect(
      screen.getByRole("menuitem", { name: "Back to editing" }),
    ).toBeTruthy();
  });

  it("puts cover editing in the menu, not on the bar", () => {
    const { rerender } = render(<BuilderTopBar {...baseProps} />);

    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));
    expect(
      screen.getByRole("menuitem", { name: "Add cover image" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("menuitem", { name: /remove cover/i }),
    ).toBeNull();

    rerender(<BuilderTopBar {...baseProps} coverImageId="asset-1" />);
    expect(
      screen.getByRole("menuitem", { name: "Change cover image" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("menuitem", { name: "Remove cover image" }),
    ).toBeTruthy();
  });

  it("edits the description from the menu dialog", () => {
    const onDescriptionChange = vi.fn();
    render(
      <BuilderTopBar
        {...baseProps}
        onDescriptionChange={onDescriptionChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Builder menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Add description" }));

    fireEvent.change(
      screen.getByRole("textbox", { name: "Quiz description" }),
      {
        target: { value: "A short blurb" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onDescriptionChange).toHaveBeenCalledWith("A short blurb");
  });
});
