import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolsSidebar } from "./ToolsSidebar";
import { SeedlingStrip } from "./SeedlingStrip";
import { createQuestion } from "@/modules/features/builder/quizFactory";

afterEach(cleanup);

describe("ToolsSidebar", () => {
  it("offers all four question tools and adds on pick", () => {
    const onAdd = vi.fn();
    render(<ToolsSidebar onAdd={onAdd} />);

    expect(
      screen.getByRole("navigation", { name: "Question tools" }),
    ).toBeTruthy();
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);

    fireEvent.click(screen.getByRole("button", { name: /matching/i }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith("matching");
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
