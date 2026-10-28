import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolsSidebar } from "./ToolsSidebar";
import { SeedlingStrip } from "./SeedlingStrip";
import { BuilderMascotTip } from "./BuilderMascotTip";
import { QuizDetailsBar } from "./QuizDetailsBar";
import { QuestionEditors } from "./QuestionEditors";
import { createQuestion } from "@/modules/features/builder/quizFactory";
import { QUESTION_DRAG_TYPE } from "@/modules/features/builder/questionDrag";
import type { QuestionType } from "@/modules/core/types";

afterEach(cleanup);

describe("ToolsSidebar", () => {
  it("offers every question tool and adds on pick", () => {
    const onAdd = vi.fn();
    render(<ToolsSidebar onAdd={onAdd} />);

    expect(
      screen.getByRole("navigation", { name: "Question tools" }),
    ).toBeTruthy();
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(8);

    fireEvent.click(screen.getByRole("button", { name: /matching/i }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith("matching");

    fireEvent.click(screen.getByRole("button", { name: /essay/i }));
    expect(onAdd).toHaveBeenCalledWith("essay");
    fireEvent.click(screen.getByRole("button", { name: /sequence/i }));
    expect(onAdd).toHaveBeenCalledWith("sequence");
  });
});

describe("QuestionEditors", () => {
  it("has an editor for every slide type", () => {
    const types: QuestionType[] = [
      "multiple-choice",
      "identification",
      "true-false",
      "matching",
      "essay",
      "reflection",
      "enumeration",
      "sequence",
    ];
    for (const type of types) {
      const { unmount } = render(
        <QuestionEditors question={createQuestion(type)} onUpdate={vi.fn()} />,
      );
      unmount();
    }
  });
});

describe("QuizDetailsBar", () => {
  it("edits the quiz description", () => {
    const onDescriptionChange = vi.fn();
    render(
      <QuizDetailsBar
        description=""
        onDescriptionChange={onDescriptionChange}
        coverImageId=""
        onCoverChange={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Quiz description"), {
      target: { value: "A short test garden" },
    });
    expect(onDescriptionChange).toHaveBeenCalledWith("A short test garden");
  });
});

describe("SeedlingStrip", () => {
  it("selects, reorders and duplicates seedlings", () => {
    const a = { ...createQuestion("multiple-choice"), prompt: "First?" };
    const b = { ...createQuestion("true-false"), prompt: "Second?" };
    const onSelect = vi.fn();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    const onMove = vi.fn();
    const onMoveTo = vi.fn();

    render(
      <SeedlingStrip
        questions={[a, b]}
        activeId={a.id}
        onSelect={onSelect}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMove={onMove}
        onMoveTo={onMoveTo}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Seedlings" }).textContent,
    ).toContain("Seedlings · 2");

    fireEvent.click(screen.getByRole("button", { name: /seedling 2/i }));
    expect(onSelect).toHaveBeenCalledWith(b.id);

    fireEvent.click(screen.getByRole("button", { name: /later/i }));
    expect(onMove).toHaveBeenCalledWith(a.id, 1);

    fireEvent.click(screen.getByRole("button", { name: /duplicate/i }));
    expect(onDuplicate).toHaveBeenCalledWith(a.id);
  });

  it("previews where a dragged seedling will land", () => {
    const a = { ...createQuestion("multiple-choice"), prompt: "First?" };
    const b = { ...createQuestion("matching"), prompt: "Second?" };
    const onMoveTo = vi.fn();

    render(
      <SeedlingStrip
        questions={[a, b]}
        activeId={a.id}
        onSelect={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onMove={vi.fn()}
        onMoveTo={onMoveTo}
      />,
    );

    const first = screen
      .getByRole("button", { name: /^Seedling 1, / })
      .closest("li");
    const second = screen
      .getByRole("button", { name: /^Seedling 2, / })
      .closest("li");
    if (!first || !second) throw new Error("seedlings missing");

    fireEvent.dragStart(first, { dataTransfer: {} });
    fireEvent.dragOver(second, { dataTransfer: {} });

    const ghost = screen.getByRole("button", { name: "Drop seedling here" });
    fireEvent.drop(ghost, { dataTransfer: {} });

    expect(onMoveTo).toHaveBeenCalledWith(a.id, 1);
  });

  it("scrolls the bed to the newest seedling", () => {
    const a = createQuestion("multiple-choice");
    const props = {
      activeId: a.id,
      onSelect: vi.fn(),
      onDuplicate: vi.fn(),
      onDelete: vi.fn(),
      onMove: vi.fn(),
      onMoveTo: vi.fn(),
    };
    const { rerender } = render(<SeedlingStrip questions={[a]} {...props} />);

    const bed = screen
      .getByRole("region", { name: "Seedlings" })
      .querySelector("ol");
    if (!bed) throw new Error("bed missing");
    const scrollTo = vi.fn();
    bed.scrollTo = scrollTo;

    rerender(
      <SeedlingStrip questions={[a, createQuestion("matching")]} {...props} />,
    );

    expect(scrollTo).toHaveBeenCalled();
  });

  it("adds a question when a tool is dropped on the bed", () => {
    const a = createQuestion("multiple-choice");
    const onAddType = vi.fn();

    render(
      <SeedlingStrip
        questions={[a]}
        activeId={a.id}
        onSelect={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onMove={vi.fn()}
        onMoveTo={vi.fn()}
        onAddType={onAddType}
      />,
    );

    fireEvent.drop(screen.getByRole("region", { name: "Seedlings" }), {
      dataTransfer: {
        types: [QUESTION_DRAG_TYPE],
        getData: () => "matching",
        dropEffect: "copy",
      },
    });

    expect(onAddType).toHaveBeenCalledWith("matching");
  });

  it("drags a seedling onto another to realign", () => {
    const a = { ...createQuestion("multiple-choice"), prompt: "First?" };
    const b = { ...createQuestion("true-false"), prompt: "Second?" };
    const c = { ...createQuestion("matching"), prompt: "Third?" };
    const onSelect = vi.fn();
    const onMoveTo = vi.fn();

    render(
      <SeedlingStrip
        questions={[a, b, c]}
        activeId={a.id}
        onSelect={onSelect}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onMove={vi.fn()}
        onMoveTo={onMoveTo}
      />,
    );

    const first = screen.getByRole("button", { name: "Seedling 1, Choice" });
    const third = screen.getByRole("button", { name: "Seedling 3, Match" });

    fireEvent.dragStart(first);
    fireEvent.dragOver(third);
    fireEvent.drop(third);

    expect(onMoveTo).toHaveBeenCalledTimes(1);
    expect(onMoveTo).toHaveBeenCalledWith(a.id, 2);
    // The dragged seedling stays selected after the drop.
    expect(onSelect).toHaveBeenCalledWith(a.id);
  });

  it("ignores drops onto itself", () => {
    const a = { ...createQuestion("multiple-choice"), prompt: "First?" };
    const onMoveTo = vi.fn();

    render(
      <SeedlingStrip
        questions={[a]}
        activeId={a.id}
        onSelect={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onMove={vi.fn()}
        onMoveTo={onMoveTo}
      />,
    );

    const only = screen.getByRole("button", { name: "Seedling 1, Choice" });
    fireEvent.dragStart(only);
    fireEvent.dragOver(only);
    fireEvent.drop(only);

    expect(onMoveTo).not.toHaveBeenCalled();
  });
});

describe("BuilderMascotTip", () => {
  it("opens a short exam tip from the header mascot", () => {
    render(<BuilderMascotTip />);

    const trigger = screen.getByRole("button", { name: "Tip" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Less is More")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Tip 2 of/i }));
    expect(screen.getByText("Plausible Wrongs")).toBeTruthy();
  });
});
