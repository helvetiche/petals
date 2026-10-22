import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiPromptButton } from "./AiPromptMenu";

afterEach(cleanup);

describe("AiPromptButton", () => {
  it("offers Rewrite and Shorten, without Generate", () => {
    render(<AiPromptButton prompt="What is a cell?" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "AI actions" }));

    expect(screen.getByText("Rewrite")).toBeTruthy();
    expect(screen.getByText("Shorten")).toBeTruthy();
    expect(screen.queryByText("Generate")).toBeNull();
    expect(screen.getByText("Premium")).toBeTruthy();
  });

  it("keeps both actions locked behind the premium gate", () => {
    render(<AiPromptButton prompt="What is a cell?" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "AI actions" }));

    expect(
      screen.getByRole("button", { name: /rewrite/i }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: /shorten/i }).hasAttribute("disabled"),
    ).toBe(true);
  });
});
