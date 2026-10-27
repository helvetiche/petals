import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createQuestion,
  createQuizDraft,
} from "@/modules/features/builder/quizFactory";
import { BuilderPreview } from "./BuilderPreview";

function twoSlideDraft() {
  const draft = createQuizDraft();
  draft.questions = [
    { ...createQuestion("multiple-choice"), prompt: "First question?" },
    { ...createQuestion("identification"), prompt: "Second question?" },
  ];
  return draft;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BuilderPreview", () => {
  it("counts down, pauses, and resumes", () => {
    render(<BuilderPreview draft={twoSlideDraft()} />);

    expect(screen.getByRole("timer").textContent).toBe("1:30");

    act(() => vi.advanceTimersByTime(2_000));
    expect(screen.getByRole("timer").textContent).toBe("1:28");

    fireEvent.click(
      screen.getByRole("button", { name: "Pause preview timer" }),
    );
    act(() => vi.advanceTimersByTime(5_000));
    expect(screen.getByRole("timer").textContent).toBe("1:28");

    fireEvent.click(
      screen.getByRole("button", { name: "Resume preview timer" }),
    );
    act(() => vi.advanceTimersByTime(3_000));
    expect(screen.getByRole("timer").textContent).toBe("1:25");
  });

  it("finishes after the last slide and can restart", () => {
    render(<BuilderPreview draft={twoSlideDraft()} />);

    fireEvent.click(screen.getByRole("button", { name: /Next slide/ }));
    expect(screen.getByText("Slide 2 of 2")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Finish preview/ }));
    expect(
      screen.getByRole("heading", { name: "Preview complete" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Restart preview/ }));
    expect(screen.getByText("Slide 1 of 2")).toBeTruthy();
  });

  it("stops the clock and offers a reset when time runs out", () => {
    render(<BuilderPreview draft={twoSlideDraft()} />);

    act(() => vi.advanceTimersByTime(90_000));
    expect(screen.getByRole("timer").textContent).toBe("0:00");
    expect(screen.getByText(/Time's up/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("timer").textContent).toBe("1:30");
  });
});
