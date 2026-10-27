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

  it("collects an essay response with a live word count", () => {
    const draft = createQuizDraft();
    draft.questions = [
      { ...createQuestion("essay"), prompt: "Why do leaves change colour?" },
    ];
    render(<BuilderPreview draft={draft} />);

    fireEvent.change(screen.getByLabelText("Your response"), {
      target: { value: "shorter days and cooler nights" },
    });
    expect(screen.getByText(/5 words/)).toBeTruthy();
  });

  it("counts listed enumeration items against the target", () => {
    const draft = createQuizDraft();
    const q = createQuestion("enumeration");
    if (q.type !== "enumeration") throw new Error("wrong type");
    q.prompt = "Name three states of matter.";
    q.items[0]!.text = "Solid";
    q.items[1]!.text = "Liquid";
    q.items[2]!.text = "Gas";
    draft.questions = [q];
    render(<BuilderPreview draft={draft} />);

    fireEvent.change(screen.getByLabelText("Your list"), {
      target: { value: "Solid\nLiquid" },
    });
    expect(screen.getByText("2 of 3 listed")).toBeTruthy();
  });

  it("places sequence steps in the tapped order", () => {
    const draft = createQuizDraft();
    const q = createQuestion("sequence");
    if (q.type !== "sequence") throw new Error("wrong type");
    q.prompt = "Order the tea ritual.";
    q.steps = [
      { id: "step_a", text: "Boil water" },
      { id: "step_b", text: "Add leaves" },
      { id: "step_c", text: "Pour and sip" },
    ];
    draft.questions = [q];
    render(<BuilderPreview draft={draft} />);

    for (const label of ["Boil water", "Add leaves", "Pour and sip"]) {
      const button = screen.getByText(label).closest("button");
      if (!button) throw new Error("step button missing");
      fireEvent.click(button);
    }
    expect(screen.getByText("3 of 3 placed")).toBeTruthy();
  });
});
